import unittest
from unittest.mock import patch
import numpy as np
from core import freebie_timer as timer
from features import freebies


class PackTests(unittest.TestCase):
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

    def test_unchanged_counter_stops(self):
        with patch.object(freebies, '_phone_row', return_value=((739,650), 573, 1)), \
             patch.object(freebies, '_click_with_log', return_value=True) as tap, \
             patch.object(freebies, '_cycle_wait', return_value=True), \
             patch.object(freebies, '_cycle_active', return_value=True), patch.object(freebies, '_log'):
            self.assertEqual(freebies._phone_collect_all(0), 0)
            tap.assert_called_once()
