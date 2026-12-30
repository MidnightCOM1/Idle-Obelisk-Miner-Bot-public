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

    def test_bursts(self):
        def row(n):
            return np.zeros((2,2)), (739,650) if n else None, 573, n
        with patch.object(freebies, '_phone_row', side_effect=[row(7),row(2),row(0)]), \
             patch.object(freebies, '_click_with_log', return_value=True) as tap, \
             patch.object(freebies, '_cycle_wait', return_value=True), \
             patch.object(freebies, '_cycle_active', return_value=True), \
             patch.object(freebies, '_log'), patch.object(freebies, '_record_claim') as record, \
             patch('random.uniform', return_value=.7) as jitter:
            self.assertEqual(freebies._phone_collect_all(0), 7)
            self.assertEqual((tap.call_count, record.call_count), (7, 7))
            self.assertEqual(jitter.call_count, 5)
            jitter.assert_called_with(.5, 1.)

    def test_unchanged_counter_stops(self):
        with patch.object(freebies, '_phone_row', return_value=(np.zeros(1), (739,650), 573, 1)), \
             patch.object(freebies, '_click_with_log', return_value=True) as tap, \
             patch.object(freebies, '_cycle_wait', return_value=True), \
             patch.object(freebies, '_cycle_active', return_value=True), patch.object(freebies, '_log'):
            self.assertEqual(freebies._phone_collect_all(0), 0)
            tap.assert_called_once()
