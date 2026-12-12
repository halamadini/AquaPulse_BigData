import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { useLanguage } from '../context/LanguageContext';

const cities = [
  {name:'جنين', en:'Jenin', position:[32.46,35.30]},
  {name:'طولكرم', en:'Tulkarm', position:[32.31,35.03]},
  {name:'نابلس', en:'Nablus', position:[32.22,35.26]},
  {name:'قلقيلية', en:'Qalqilya', position:[32.19,34.97]},
  {name:'رام الله', en:'Ramallah', position:[31.90,35.20]},
  {name:'أريحا', en:'Jericho', position:[31.86,35.46]},
  {name:'بيت لحم', en:'Bethlehem', position:[31.70,35.20]},
  {name:'الخليل', en:'Hebron', position:[31.53,35.10]}
];
export default function MapView({ statistics = [] }) {
  const { lang, t } = useLanguage();
  const byArea = new Map(statistics.map(s => [String(s.area || '').toLowerCase(), s]));
  const getStats = city => byArea.get(city.en.toLowerCase()) || byArea.get(city.name.toLowerCase());
  return <div className="map-wrap">
    <MapContainer center={[31.95,35.22]} zoom={8} scrollWheelZoom={false} className="leaflet-map">
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      {cities.map(city => {
        const s = getStats(city);
        const affected = s && (Number(s.waterOutages) + Number(s.lowPressure) + Number(s.waterLeaks) > 0);
        const color = !s ? '#718096' : affected ? '#dc6b58' : '#219b78';
        return <CircleMarker key={city.en} center={city.position} radius={s ? 11 : 8} pathOptions={{color, fillColor:color, fillOpacity:.78}}>
          <Popup><b>{lang === 'ar' ? city.name : city.en}</b><br/>{s ? `${t('count')}: ${s.totalReports ?? 0}` : t('noData')}</Popup>
        </CircleMarker>;
      })}
    </MapContainer>
    <div className="map-legend"><span><i className="dot red"/> {t('outages')}</span><span><i className="dot green"/> {lang === 'ar' ? 'بيانات دون مشكلات مسجلة' : 'No reported issue counts'}</span><span><i className="dot gray"/> {t('noData')}</span></div>
  </div>;
}