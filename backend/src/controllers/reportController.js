
import {
    saveReports,
    getAllReports,
    getReportsByArea
} from '../models/Report.js';


export async function createReports(req, res) {
    try {
        const reports = Array.isArray(req.body)
            ? req.body
            : req.body?.reports;

        if (!Array.isArray(reports)) {
            return res.status(400).json({
                success: false,
                message: 'Request must contain a reports array'
            });
        }

        const result = await saveReports(reports);

        return res.status(200).json({
            success: true,
            message: 'Reports processed successfully',
            data: result
        });

    } catch (error) {
        console.error('Create reports error:', error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


export async function listReports(req, res) {
    try {
        const reports = await getAllReports();

        return res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });

    } catch (error) {
        console.error('Get reports error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve reports'
        });
    }
}


export async function listReportsByArea(req, res) {
    try {
        const area = String(req.params.area ?? '').trim();

        if (!area) {
            return res.status(400).json({
                success: false,
                message: 'Area is required'
            });
        }

        const reports = await getReportsByArea(area);

        return res.status(200).json({
            success: true,
            area,
            count: reports.length,
            data: reports
        });

    } catch (error) {
        console.error('Get reports by area error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve area reports'
        });
    }
}
