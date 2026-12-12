
import { getDB } from '../config/database.js';

const COLLECTION_NAME = 'reports';

const VALID_ISSUE_TYPES = [
    'WATER_OUTAGE',
    'LOW_WATER_PRESSURE',
    'WATER_LEAK'
];

function validationError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
}

function prepareReport(report) {
    if (!report || typeof report !== 'object' || Array.isArray(report)) {
        throw validationError('Invalid report object');
    }

    const reportId = String(report.reportId ?? '').trim();
    const area = String(report.area ?? '').trim();
    const issueType = String(report.issueType ?? '').trim().toUpperCase();

    const description =
        String(report.description ?? '').trim() ||
        'No description provided';

    const reportedAt = new Date(report.reportedAt);

    if (!reportId) throw validationError('Report ID is required');
    if (!area) throw validationError('Area is required');

    if (!VALID_ISSUE_TYPES.includes(issueType)) {
        throw validationError('Invalid issue type');
    }

    if (Number.isNaN(reportedAt.getTime())) {
        throw validationError('Invalid reportedAt timestamp');
    }

    return {
        reportId,
        area,
        issueType,
        description,
        reportedAt
    };
}

export async function saveReports(reports) {
    if (!Array.isArray(reports)) {
        throw validationError('Reports must be an array');
    }

    if (reports.length === 0) {
        return {
            received: 0,
            inserted: 0,
            updated: 0,
            matched: 0
        };
    }

    // Validate all reports before writing anything.
    const preparedReports = reports.map(prepareReport);

    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    await collection.createIndex(
        { reportId: 1 },
        { unique: true }
    );

    const operations = preparedReports.map(report => ({
        updateOne: {
            filter: { reportId: report.reportId },
            update: { $set: report },
            upsert: true
        }
    }));

    const result = await collection.bulkWrite(
        operations,
        { ordered: true }
    );

    return {
        received: reports.length,
        inserted: result.upsertedCount,
        updated: result.modifiedCount,
        matched: result.matchedCount
    };
}

export async function getAllReports() {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({})
        .sort({ reportedAt: -1 })
        .toArray();
}

export async function getReportsByArea(area) {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({ area })
        .sort({ reportedAt: -1 })
        .toArray();
}
