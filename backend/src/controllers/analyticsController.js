
import {
    saveAlerts,
    getAllAlerts,
    getAlertsByArea,
    getAlertsByLevel
} from '../models/Alert.js';

import {
    saveAreaStatistics,
    getAllAreaStatistics,
    getLatestAreaStatistics,
    getDashboardSummary
} from '../models/AreaStatistics.js';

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

export async function saveAnalytics(req, res) {
    try {
        const {
            areaStatistics = [],
            alerts = []
        } = req.body ?? {};

        if (!Array.isArray(areaStatistics) ||
            !Array.isArray(alerts)) {
            return res.status(400).json({
                success: false,
                message: 'areaStatistics and alerts must be arrays'
            });
        }

        if (areaStatistics.length === 0 && alerts.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No analytics data provided'
            });
        }

        let statisticsResult = null;
        let alertsResult = null;

        if (areaStatistics.length > 0) {
            statisticsResult =
                await saveAreaStatistics(areaStatistics);
        }

        if (alerts.length > 0) {
            alertsResult = await saveAlerts(alerts);
        }

        return res.status(200).json({
            success: true,
            message: 'Analytics saved successfully',
            data: {
                areaStatistics: statisticsResult,
                alerts: alertsResult
            }
        });

    } catch (error) {
        return handleError(res, error, 'Save analytics error');
    }
}

export async function getSummary(req, res) {
    try {
        const summary = await getDashboardSummary();

        return res.status(200).json({
            success: true,
            data: summary
        });

    } catch (error) {
        return handleError(res, error, 'Get dashboard summary error');
    }
}

export async function listLatestAreaStatistics(req, res) {
    try {
        const statistics = await getLatestAreaStatistics();

        return res.status(200).json({
            success: true,
            count: statistics.length,
            data: statistics
        });

    } catch (error) {
        return handleError(res, error, 'Get area statistics error');
    }
}

export async function listAllAreaStatistics(req, res) {
    try {
        const statistics = await getAllAreaStatistics();

        return res.status(200).json({
            success: true,
            count: statistics.length,
            data: statistics
        });

    } catch (error) {
        return handleError(res, error, 'Get all statistics error');
    }
}

export async function listAlerts(req, res) {
    try {
        const alerts = await getAllAlerts();

        return res.status(200).json({
            success: true,
            count: alerts.length,
            data: alerts
        });

    } catch (error) {
        return handleError(res, error, 'Get alerts error');
    }
}

export async function listAlertsByArea(req, res) {
    try {
        const area = String(req.params.area ?? '').trim();

        if (!area) {
            return res.status(400).json({
                success: false,
                message: 'Area is required'
            });
        }

        const alerts = await getAlertsByArea(area);

        return res.status(200).json({
            success: true,
            area,
            count: alerts.length,
            data: alerts
        });

    } catch (error) {
        return handleError(res, error, 'Get alerts by area error');
    }
}

export async function listAlertsByLevel(req, res) {
    try {
        const alertLevel = String(req.params.level ?? '')
            .trim()
            .toUpperCase();

        const validLevels = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'];

        if (!validLevels.includes(alertLevel)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid alert level'
            });
        }

        const alerts = await getAlertsByLevel(alertLevel);

        return res.status(200).json({
            success: true,
            alertLevel,
            count: alerts.length,
            data: alerts
        });

    } catch (error) {
        return handleError(res, error, 'Get alerts by level error');
    }
}
