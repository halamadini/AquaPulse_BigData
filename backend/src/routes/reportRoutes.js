
import { Router } from 'express';

import {
    createReports,
    listReports,
    listReportsByArea
} from '../controllers/reportController.js';

const router = Router();


router.post('/', createReports);


router.get('/', listReports);

router.get('/area/:area', listReportsByArea);

export default router;
