import unittest
from unittest.mock import patch
import numpy as np
from core import freebie_timer as timer
from features import freebies


class PackTests(unittest.TestCase):
    def test_snapshot_requires_one_complete_unexpired_reading(self):
        from web.state_builder import _pack_snapshot
        state = freebies.state
        with (patch.object(state, "game_running", True),
              patch.object(state, "freebie_observation", None),
              patch.object(state, "freebie_ready_ts", 0, create=True),
              patch.object(state, "freebie_capacity", None, create=True),
              patch.object(state, "freebie_banked", None, create=True),
              patch.object(timer, "read_pack", side_effect=[(90, 8, 35), (None, 7, 35), (80, None, None)]),
              patch("time.monotonic", return_value=100) as clock):
            freebies._observe_pack(None, 0)
            clock.return_value = 120
            self.assertEqual(_pack_snapshot(state), dict(bank=8, capacity=35, age_s=20, remaining_s=70))
            state.game_running = False
            self.assertIsNone(_pack_snapshot(state))
            state.game_running = True
            clock.return_value = 190
            self.assertIsNone(_pack_snapshot(state))
            for _ in range(2):
                freebies._observe_pack(None, 0)
                self.assertIsNone(_pack_snapshot(state))

    def test_clock(self):
        image = np.zeros((80, 864), np.uint8)
        for x, digit in zip((464,495,510), (2,4,6)):
            image[30:49, x:x+10] = timer._font()[digit]*255
        self.assertEqual(timer.read_row(image, 40), (166, None))
        image[:, 495:505] = 0
        self.assertEqual(timer.read_row(image, 40), (None, None))

    def test_long_timer_and_changed_capacity(self):
        image = np.zeros((80, 864), np.uint8)
        for x, digit in zip((464,495,510,732,747,783,798), (7,0,0,3,6,3,6)):
            image[30:49, x:x+10] = timer._font()[digit]*255
        image[27:52,765:777] = 255
        self.assertEqual(timer.read_pack(image, 40), (420, 36, 36))
        image[30:49,747:757] = timer._font()[7]*255
        self.assertEqual(timer.read_pack(image, 40), (420, None, None))
        image[30:49,732:742] = 0
        self.assertEqual(timer.read_pack(image, 40), (420, 7, 36))

    def test_scaled_eight_with_faint_edge_on_phone(self):
        # Quantized bank glyph at 864x1872. A faint edge adds a column
        # at the default threshold, pushing the template error above .26.
        pixels = [
            '....XXXX...', '..bXXXXXX..', '..XXX..XXX.', '..XX...+XX.',
            'b+XX....XX.', 'b+XX....XX.', 'b+XX....XX.', '.bXX....XX.',
            '..XX...XXX.', '..XXXXXXXX.', '..XXXXXXXX.', 'b+XX...XXX.',
            'XXXX....XXb', 'XXXX....+Xa', 'XXXX....+Xa', 'XXXX....XXb',
            'XXXX...XXX.', 'aXXX...XXX.', '..XXXXXXX+.', '...bXXXXb..',
        ]
        gray = {'.': 0, 'b': 115, 'a': 123, '+': 128, 'X': 210}
        image = np.zeros((80, 864), np.uint8)
        image[30:50, 741:752] = [[gray[c] for c in line] for line in pixels]
        image[28:53, 757:768] = 255
        for x, digit in [(774, 3), (790, 5)]:
            image[30:49, x:x+10] = timer._font()[digit]*255
        self.assertIsNone(timer.number(image[:, 710:757], (1, 2, 3)))
        self.assertEqual(timer.read_pack(image, 40), (None, 8, 35))

    def test_conflicting_or_single_fallback_read_is_not_a_count(self):
        for values in ([None, 8, 8, 6], [None, None, 8, None]):
            with patch.object(timer, 'number', side_effect=values):
                self.assertIsNone(timer._bank_number(timer._font()[8]*255))

    def test_obscured_counter_is_not_a_claim(self):
        first = ((739,650), 573, 5)
        hidden = None
        with (patch.object(freebies, '_phone_row', side_effect=[first, hidden, hidden, hidden]),
              patch.object(freebies, '_click_with_log', return_value=True) as tap,
              patch.object(freebies, '_cycle_wait', return_value=True),
              patch.object(freebies, '_cycle_active', return_value=True),
              patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record):
            self.assertEqual(freebies._phone_collect_all(0), 0)
            tap.assert_called_once()
            record.assert_not_called()

    def test_one_click_and_single_pack_modes(self):
        def row(n):
            return (739,650) if n else None, 573, n
        with patch.object(freebies, '_phone_row', side_effect=[row(17),row(0),row(2),row(1),row(0)]), \
             patch.object(freebies, '_click_with_log', return_value=True) as tap, \
             patch.object(freebies, '_cycle_wait', return_value=True), \
             patch.object(freebies, '_cycle_active', return_value=True), \
             patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record, \
             patch('random.uniform', return_value=.7) as jitter:
            self.assertEqual(freebies._phone_collect_all(0), 17)
            self.assertEqual((tap.call_count, record.call_count), (1, 17))
            self.assertEqual(freebies._phone_collect_all(0), 2)
            self.assertEqual((tap.call_count, record.call_count), (3, 19))
            self.assertEqual(jitter.call_count, 1)
            jitter.assert_called_with(.5, 1.)

    def test_nine_through_eight_to_empty(self):
        rows = [((739, 650) if n else None, 573, n) for n in range(9, -1, -1)]
        with (patch.object(freebies, '_phone_row', side_effect=rows),
              patch.object(freebies, '_click_with_log', return_value=True) as tap,
              patch.object(freebies, '_cycle_wait', return_value=True),
              patch.object(freebies, '_cycle_active', return_value=True),
              patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record):
            self.assertEqual(freebies._phone_collect_all(0), 9)
            self.assertEqual((tap.call_count, record.call_count), (9, 9))

    def test_stable_green_claim_retries_using_latest_match_and_counts_only_decrease(self):
        first = ((739, 1593), 1516, 1)
        latest = ((739, 1591), 1514, 1)
        rows = [first, first, first, latest, (None, 1514, 0)]
        with (patch.object(freebies, '_phone_row', side_effect=rows),
              patch.object(freebies, '_click_with_log', return_value=True) as tap,
              patch.object(freebies, '_cycle_wait', return_value=True),
              patch.object(freebies, '_cycle_active', return_value=True),
              patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record):
            self.assertEqual(freebies._phone_collect_all(0), 1)
            self.assertEqual(tap.call_count, 2)
            tap.assert_called_with(739, 1591, 'claim-button')
            record.assert_called_once_with(verified=True)

    def test_uncertain_or_moved_claim_never_retries(self):
        first = ((739, 1593), 1516, 1)
        for other in (None, (None, 1516, 1), ((750, 1593), 1516, 1),
                      ((739, 1593), 1516, 2), ((739, 1593), 1530, 1)):
            with (self.subTest(other=other),
                  patch.object(freebies, '_phone_row', side_effect=[first, first, other, first]),
                  patch.object(freebies, '_click_with_log', return_value=True) as tap,
                  patch.object(freebies, '_cycle_wait', return_value=True),
                  patch.object(freebies, '_cycle_active', return_value=True),
                  patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record):
                self.assertEqual(freebies._phone_collect_all(0), 0)
                tap.assert_called_once()
                record.assert_not_called()

    def test_pause_before_retry_stops_input(self):
        with (patch.object(freebies, '_phone_row', return_value=((739, 1593), 1516, 1)),
              patch.object(freebies, '_click_with_log', return_value=True) as tap,
              patch.object(freebies, '_cycle_wait', return_value=True),
              patch.object(freebies, '_cycle_active', side_effect=[True, False]),
              patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record):
            self.assertEqual(freebies._phone_collect_all(0), 0)
            tap.assert_called_once()
            record.assert_not_called()

    def test_unchanged_counter_retries_only_once(self):
        with patch.object(freebies, '_phone_row', return_value=((739,650), 573, 1)), \
             patch.object(freebies, '_click_with_log', return_value=True) as tap, \
             patch.object(freebies, '_cycle_wait', return_value=True), \
             patch.object(freebies, '_cycle_active', return_value=True), patch.object(freebies, '_log'):
            self.assertEqual(freebies._phone_collect_all(0), 0)
            self.assertEqual(tap.call_count, 2)
