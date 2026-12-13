
import { Router } from 'express';

import {
    saveAnalytics,
    getSummary,
    listLatestAreaStatistics,
    listAllAreaStatistics,
    listAlerts,
    listAlertsByArea,
    listAlertsByLevel
} from '../controllers/analyticsController.js';

const router = Router();

router.post('/', saveAnalytics);

router.get('/summary', getSummary);

router.get('/statistics/latest', listLatestAreaStatistics);

router.get('/statistics', listAllAreaStatistics);

router.get('/alerts', listAlerts);

router.get('/alerts/area/:area', listAlertsByArea);

router.get('/alerts/level/:level', listAlertsByLevel);

export default router;
