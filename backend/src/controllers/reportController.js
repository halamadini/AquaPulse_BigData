
import {
    saveReports,
    getAllReports,
    getReportsByArea
} from '../models/Report.js';

function handleError(res, error, operation) {
    console.error(`${operation}:`, error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: statusCode === 400
            ? error.message
            : 'An internal server error occurred'
    });
}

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
        return handleError(res, error, 'Create reports error');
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
        return handleError(res, error, 'Get reports error');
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
        return handleError(res, error, 'Get reports by area error');
    }
}

