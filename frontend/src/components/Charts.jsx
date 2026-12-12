import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const COLORS = ['#dc6b58','#e6a64c','#4c9fba'];
export function AreaChart({ data }) {
  const { t } = useLanguage();
  const rows = data.map(x => ({ name:x.area, reports:Number(x.totalReports)||0 }));
  return <div className="chart-box"><ResponsiveContainer width="100%" height={260}><BarChart data={rows} margin={{top:10,right:8,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis allowDecimals={false} tick={{fontSize:11}}/><Tooltip/><Bar dataKey="reports" name={t('count')} fill="#238c91" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>;
}
export function IssueChart({ data }) {
  const { t } = useLanguage();
  const values = [
    {name:t('outage'),value:data.reduce((a,x)=>a+(Number(x.waterOutages)||0),0)},
    {name:t('pressure'),value:data.reduce((a,x)=>a+(Number(x.lowPressure)||0),0)},
    {name:t('leak'),value:data.reduce((a,x)=>a+(Number(x.waterLeaks)||0),0)}
  ].filter(x=>x.value>0);
  return <div className="chart-box"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={values} dataKey="value" nameKey="name" cx="50%" cy="48%" outerRadius={85} label>{values.map((x,i)=><Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer>{values.length===0&&<p className="chart-empty">{t('noData')}</p>}</div>;
}