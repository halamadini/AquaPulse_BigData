
import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Droplets,
  MapPin,
  RefreshCw,
  ArrowUpRight,
  ClipboardList,
  ShieldCheck,
  Waves,
  TrendingUp
} from 'lucide-react';

import Shell from './components/Shell';
import MapView from './components/MapView';
import { AreaChart, IssueChart } from './components/Charts';
import { useLanguage } from './context/LanguageContext';

import {
  getReports,
  getStatistics,
  getAlerts,
  getSummary
} from './services/api';


function useDashboard() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [r, s, a, dashboard] = await Promise.all([
        getReports(),
        getStatistics(),
        getAlerts(),
        getSummary()
      ]);

      setReports(r.data || []);
      setStats(s.data || []);
      setAlerts(a.data || []);
      setSummary(dashboard.data || null);

      setError('');

    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const id = setInterval(refresh, 20000);

    return () => clearInterval(id);
  }, [refresh]);

  return {
    reports,
    stats,
    alerts,
    summary,
    loading,
    error,
    refresh
  };
}


function Metric({ icon, label, value, tone, detail }) {
  return (
      <article className="metric card">
      <span className={`metric-icon ${tone}`}>
        {icon}
      </span>

        <div className="metric-copy">
          <small>{label}</small>
          <strong>{value}</strong>
          {detail && <em>{detail}</em>}
        </div>
      </article>
  );
}


function PageHeading({ eyebrow, title, description, action }) {
  return (
      <div className="page-heading">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>

        {action}
      </div>
  );
}


function AlertList({ alerts }) {
  const { t } = useLanguage();

  if (!alerts.length) {
    return (
        <div className="empty-state">
          <ShieldCheck size={27} />
          <p>{t('noAlerts')}</p>
        </div>
    );
  }

  return (
      <div className="alert-list">
        {alerts.map((a, i) => (
            <div
                className="alert-row"
                key={a._id || a.reportId || i}
            >
          <span className={`severity ${String(a.alertLevel || 'unknown').toLowerCase()}`}>
            {t(String(a.alertLevel || 'unknown').toLowerCase())}
          </span>

              <div className="alert-main">
                <b>{a.area} — {a.issueType}</b>
                <small>{a.reportId}</small>
              </div>

              <small>
                {a.reportedAt
                    ? new Date(a.reportedAt).toLocaleString()
                    : ''}
              </small>
            </div>
        ))}
      </div>
  );
}


function Dashboard({ data }) {
  const { t, lang } = useLanguage();

  const totalReports = data.summary?.storedReports ?? 0;
  const totalOutages = data.summary?.waterOutages ?? 0;
  const totalAll = data.summary?.totalReports ?? 0;

  const outagePct = totalAll
      ? Math.round((totalOutages / totalAll) * 100)
      : 0;

  const affected = data.summary?.affectedAreas ?? 0;

  const ranked = [...data.stats]
      .sort((a, b) =>
          (Number(b.totalReports) || 0) -
          (Number(a.totalReports) || 0)
      )
      .slice(0, 5);

  return (
      <main className="container">

        <section className="dashboard-welcome">
          <div className="welcome-copy">

          <span className="eyebrow">
            <Activity size={15} />
            {t('tagline')}
          </span>

            <h1>{t('welcome')}</h1>
            <p>{t('intro')}</p>

            <div className="hero-actions">
              <Link className="btn light-btn" to="/live">
                <Activity size={17} />
                {t('liveMonitoring')}
              </Link>

              <Link className="btn light-btn" to="/map">
                <MapPin size={17} />
                {t('viewMap')}
              </Link>
            </div>
          </div>

          <div className="welcome-visual">
            <div className="water-orbit">
              <Droplets size={76} />
            </div>

            <span className="orbit-caption">
            {lang === 'ar' ? 'مراقبة لحظية' : 'Live monitoring'}
          </span>
          </div>
        </section>


        <div className="dashboard-toolbar">
          <div>
            <h2>{t('dashboard')}</h2>

            <p>
              {data.loading
                  ? t('loading')
                  : data.error
                      ? t('connectionError')
                      : lang === 'ar'
                          ? 'ملخص البيانات المستلمة من النظام'
                          : 'Summary of data received by the system'}
            </p>
          </div>

          <button className="refresh-btn" onClick={data.refresh}>
            <RefreshCw size={15} />
            {t('refresh')}
          </button>
        </div>


        <div className="metrics">

          <Metric
              icon={<ClipboardList />}
              label={t('totalReports')}
              value={totalReports}
              tone="teal"
              detail={lang === 'ar' ? 'بلاغات محفوظة' : 'Stored reports'}
          />

          <Metric
              icon={<MapPin />}
              label={t('affectedAreas')}
              value={affected}
              tone="blue"
              detail={lang === 'ar' ? 'مناطق ضمن الإحصائيات' : 'Areas in statistics'}
          />

          <Metric
              icon={<Droplets />}
              label={t('outages')}
              value={totalOutages}
              tone="coral"
              detail={`${t('outagePercentage')}: ${outagePct}%`}
          />

          <Metric
              icon={<AlertTriangle />}
              label={t('alertsCount')}
              value={data.summary?.totalAlerts ?? 0}
              tone="gold"
              detail={lang === 'ar' ? 'تنبيهات محفوظة' : 'Stored alerts'}
          />

        </div>


        <div className="section-head">
          <div>
            <h2>{t('map')}</h2>
            <p>{t('mapNote')}</p>
          </div>

          <Link to="/map" className="text-link">
            {t('viewMap')}
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <MapView statistics={data.stats} />


        <div className="analytics-grid">

          <section className="card panel">
            <div className="panel-heading">
              <div>
                <h2>{t('totalByArea')}</h2>
                <p>
                  {lang === 'ar'
                      ? 'مبني على أحدث إحصائية لكل منطقة'
                      : 'Based on latest statistics per area'}
                </p>
              </div>

              <TrendingUp size={19} />
            </div>

            <AreaChart data={data.stats} />
          </section>


          <section className="card panel">
            <div className="panel-heading">
              <div>
                <h2>{t('issueDistribution')}</h2>
                <p>
                  {lang === 'ar'
                      ? 'توزيع أنواع المشكلات المسجلة'
                      : 'Distribution of recorded issue types'}
                </p>
              </div>

              <Waves size={19} />
            </div>

            <IssueChart data={data.stats} />
          </section>

        </div>


        <div className="bottom-grid">

          <section className="card panel">
            <div className="panel-heading">
              <h2>{t('areaRanking')}</h2>
              <span className="subtle-tag">{t('topAreas')}</span>
            </div>

            {ranked.length ? (
                ranked.map((x, i) => (
                    <div className="ranking-row" key={x.area}>
                      <span className="rank-number">{i + 1}</span>
                      <b>{x.area}</b>

                      <div className="rank-track">
                        <i
                            style={{
                              width: `${Math.max(
                                  5,
                                  (Number(x.totalReports) || 0) /
                                  (Number(ranked[0]?.totalReports) || 1) * 100
                              )}%`
                            }}
                        />
                      </div>

                      <strong>{x.totalReports}</strong>
                    </div>
                ))
            ) : (
                <p className="muted">{t('noData')}</p>
            )}
          </section>


          <section className="card panel">
            <div className="panel-heading">
              <h2>{t('recentAlerts')}</h2>

              <Link to="/authorities" className="text-link">
                {t('all')}
              </Link>
            </div>

            <AlertList alerts={data.alerts.slice(0, 5)} />
          </section>

        </div>

        {data.error && (
            <p className="error-banner">
              {t('connectionError')}: {data.error}
            </p>
        )}

      </main>
  );
}


function ReportTable({ reports }) {
  const { t } = useLanguage();

  return (
      <div className="table-wrap">
        <table>
          <thead>
          <tr>
            <th>{t('id')}</th>
            <th>{t('area')}</th>
            <th>{t('issue')}</th>
            <th>{t('description')}</th>
            <th>{t('date')}</th>
          </tr>
          </thead>

          <tbody>
          {reports.map((r, i) => (
              <tr key={r._id || r.reportId || i}>
                <td>{r.reportId || '—'}</td>
                <td>{r.area || '—'}</td>
                <td>{r.issueType || '—'}</td>
                <td>{r.description || '—'}</td>
                <td>
                  {r.reportedAt
                      ? new Date(r.reportedAt).toLocaleString()
                      : '—'}
                </td>
              </tr>
          ))}
          </tbody>
        </table>

        {!reports.length && (
            <p className="muted">{t('noData')}</p>
        )}
      </div>
  );
}


function Authorities({ data }) {
  const { t } = useLanguage();

  const summary = data.summary;

  const totalReports = summary?.storedReports ?? 0;
  const affectedAreas = summary?.affectedAreas ?? 0;
  const outages = summary?.waterOutages ?? 0;
  const alerts = summary?.totalAlerts ?? 0;

  return (
      <main className="container">

        <PageHeading
            eyebrow={t('authorities')}
            title={t('authoritiesDashboard')}
            description={t('authoritiesText')}
            action={
              <button className="refresh-btn" onClick={data.refresh}>
                <RefreshCw size={15} />
                {t('refresh')}
              </button>
            }
        />

        <div className="metrics">

          <Metric
              icon={<ClipboardList />}
              label={t('totalReports')}
              value={totalReports}
              tone="teal"
          />

          <Metric
              icon={<MapPin />}
              label={t('affectedAreas')}
              value={affectedAreas}
              tone="blue"
          />

          <Metric
              icon={<Droplets />}
              label={t('outages')}
              value={outages}
              tone="coral"
          />

          <Metric
              icon={<AlertTriangle />}
              label={t('alertsCount')}
              value={alerts}
              tone="gold"
          />

        </div>


        <div className="section-head">
          <div>
            <h2>{t('map')}</h2>
            <p>{t('mapNote')}</p>
          </div>
        </div>

        <MapView statistics={data.stats} />


        <div className="analytics-grid">

          <section className="card panel">
            <h2>{t('totalByArea')}</h2>
            <AreaChart data={data.stats} />
          </section>

          <section className="card panel">
            <h2>{t('issueDistribution')}</h2>
            <IssueChart data={data.stats} />
          </section>

        </div>


        <section className="card panel">
          <h2>{t('recentAlerts')}</h2>
          <AlertList alerts={data.alerts} />
        </section>

        <section className="card panel">
          <h2>{t('latestReports')}</h2>
          <ReportTable reports={data.reports.slice(0, 10)} />
        </section>

        {data.error && (
            <p className="error-banner">
              {t('connectionError')}: {data.error}
            </p>
        )}

      </main>
  );
}


function LiveMonitoring({ data }) {
  const { t, lang } = useLanguage();

  const summary = data.summary;

  const totalReports = summary?.storedReports ?? 0;
  const affectedAreas = summary?.affectedAreas ?? 0;
  const outages = summary?.waterOutages ?? 0;
  const alerts = summary?.totalAlerts ?? 0;

  const recent = [...data.reports]
      .sort((a, b) =>
          new Date(b.reportedAt) - new Date(a.reportedAt)
      )
      .slice(0, 15);

  return (
      <main className="container">

        <PageHeading
            eyebrow={t('liveMonitoring')}
            title={t('liveMonitoring')}
            description={t('liveDescription')}
            action={
              <button className="refresh-btn" onClick={data.refresh}>
                <RefreshCw size={15} />
                {t('refresh')}
              </button>
            }
        />


        <div className="live-status-strip">
          <span className="live-pulse" />
          <b>{t('autoRefresh')}</b>

          <small>
            {lang === 'ar'
                ? 'تحديث كل 20 ثانية'
                : 'Refreshes every 20 seconds'}
          </small>
        </div>


        <div className="metrics">

          <Metric
              icon={<Activity />}
              label={t('totalReports')}
              value={totalReports}
              tone="teal"
          />

          <Metric
              icon={<MapPin />}
              label={t('affectedAreas')}
              value={affectedAreas}
              tone="blue"
          />

          <Metric
              icon={<Droplets />}
              label={t('outages')}
              value={outages}
              tone="coral"
          />

          <Metric
              icon={<AlertTriangle />}
              label={t('alertsCount')}
              value={alerts}
              tone="gold"
          />

        </div>


        <section className="card panel">
          <div className="panel-heading">
            <div>
              <h2>{t('latestIncoming')}</h2>
              <p>{t('latestIncomingDescription')}</p>
            </div>

            <Activity size={19} />
          </div>

          <ReportTable reports={recent} />
        </section>


        <section className="card panel">
          <div className="panel-heading">
            <h2>{t('recentAlerts')}</h2>
          </div>

          <AlertList alerts={data.alerts.slice(0, 10)} />
        </section>


        {data.error && (
            <p className="error-banner">
              {t('connectionError')}: {data.error}
            </p>
        )}

      </main>
  );
}


function AnalyticsPage({ data }) {
  const { t } = useLanguage();

  return (
      <main className="container">

        <PageHeading
            eyebrow={t('analytics')}
            title={t('analytics')}
            description={t('analyticsDescription')}
            action={
              <button className="refresh-btn" onClick={data.refresh}>
                <RefreshCw size={15} />
                {t('refresh')}
              </button>
            }
        />


        <div className="analytics-grid">

          <section className="card panel">
            <div className="panel-heading">
              <div>
                <h2>{t('totalByArea')}</h2>
                <p>{t('latestStatistics')}</p>
              </div>

              <TrendingUp size={19} />
            </div>

            <AreaChart data={data.stats} />
          </section>


          <section className="card panel">
            <div className="panel-heading">
              <div>
                <h2>{t('issueDistribution')}</h2>
                <p>{t('issueDistributionDescription')}</p>
              </div>

              <Waves size={19} />
            </div>

            <IssueChart data={data.stats} />
          </section>

        </div>


        <section className="card panel">
          <h2>{t('areaRanking')}</h2>

          {[...data.stats]
              .sort((a, b) =>
                  (Number(b.totalReports) || 0) -
                  (Number(a.totalReports) || 0)
              )
              .map((x, i) => (
                  <div className="ranking-row" key={x.area}>
                    <span className="rank-number">{i + 1}</span>
                    <b>{x.area}</b>

                    <div className="rank-track">
                      <i
                          style={{
                            width: `${Math.max(
                                5,
                                (Number(x.totalReports) || 0) /
                                Math.max(
                                    1,
                                    ...data.stats.map(v =>
                                        Number(v.totalReports) || 0
                                    )
                                ) * 100
                            )}%`
                          }}
                      />
                    </div>

                    <strong>{x.totalReports}</strong>
                  </div>
              ))}

          {!data.stats.length && (
              <p className="muted">{t('noData')}</p>
          )}
        </section>


        {data.error && (
            <p className="error-banner">
              {t('connectionError')}: {data.error}
            </p>
        )}

      </main>
  );
}


function AlertsPage({ data }) {
  const { t } = useLanguage();
  const [level, setLevel] = useState('ALL');

  const filtered = level === 'ALL'
      ? data.alerts
      : data.alerts.filter(
          a => String(a.alertLevel || '').toUpperCase() === level
      );

  return (
      <main className="container">

        <PageHeading
            eyebrow={t('alerts')}
            title={t('alerts')}
            description={t('alertsDescription')}
            action={
              <button className="refresh-btn" onClick={data.refresh}>
                <RefreshCw size={15} />
                {t('refresh')}
              </button>
            }
        />


        <div className="alert-filters">
          {['ALL', 'HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'].map(v => (
              <button
                  key={v}
                  className={level === v ? 'filter-active' : ''}
                  onClick={() => setLevel(v)}
              >
                {v === 'ALL' ? t('all') : t(v.toLowerCase())}
              </button>
          ))}
        </div>


        <section className="card panel">
          <AlertList alerts={filtered} />
        </section>


        {data.error && (
            <p className="error-banner">
              {t('connectionError')}: {data.error}
            </p>
        )}

      </main>
  );
}


function MapPage({ stats }) {
  const { t } = useLanguage();

  return (
      <main className="container">
        <PageHeading
            title={t('map')}
            description={t('mapNote')}
        />

        <MapView statistics={stats} />
      </main>
  );
}


export default function App() {
  const data = useDashboard();

  return (
      <Shell>
        <Routes>

          <Route
              path="/"
              element={<Dashboard data={data} />}
          />

          <Route
              path="/live"
              element={<LiveMonitoring data={data} />}
          />

          <Route
              path="/analytics"
              element={<AnalyticsPage data={data} />}
          />

          <Route
              path="/alerts"
              element={<AlertsPage data={data} />}
          />

          <Route
              path="/authorities"
              element={<Authorities data={data} />}
          />

          <Route
              path="/map"
              element={<MapPage stats={data.stats} />}
          />

          <Route
              path="*"
              element={<Dashboard data={data} />}
          />

        </Routes>
      </Shell>
  );
}
