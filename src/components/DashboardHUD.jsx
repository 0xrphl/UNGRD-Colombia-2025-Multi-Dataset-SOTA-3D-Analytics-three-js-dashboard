import React from 'react';
import { Film, TrendingUp, Package, Activity } from 'lucide-react';
import netflixData from '../data/netflix_summary.json';
import retailData from '../data/retail_summary.json';
import bebidasData from '../data/bebidas_summary.json';
import crossData from '../data/cross_summary.json';

export default function DashboardHUD({ activeTab }) {
  return (
    <aside style={{
      position: 'absolute',
      bottom: '24px',
      left: '24px',
      right: '24px',
      zIndex: 20,
      pointerEvents: 'none'
    }}>
      <div style={{ pointerEvents: 'auto' }}>
        {activeTab === 'netflix' && (
          <div className="glass-panel-glow" style={{ padding: '14px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Film size={18} color="#e50914" /> Netflix Catalog Strategy & 3D Topography
                </h2>
                <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Source: netflix_limpio.csv (8,793 titles processed & verified)</p>
              </div>
              <span style={{ fontSize: '0.7rem', background: 'rgba(229,9,20,0.15)', color: '#ff4d5a', padding: '3px 8px', borderRadius: '14px' }}>
                3D Live
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOTAL TITLES</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>{netflixData.total_titles.toLocaleString()}</p>
                <p style={{ fontSize: '0.68rem', color: '#10b981' }}>Global Streaming</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>MOVIES VS TV</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#e50914' }}>
                  {netflixData.movie_count.toLocaleString()} <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>/ {netflixData.tv_count.toLocaleString()}</span>
                </p>
                <p style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>70% Movies | 30% TV</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>AVG DURATION</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>{netflixData.avg_movie_duration_min} min</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Corta (≤100m)</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOP COUNTRY</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#00f2fe' }}>{netflixData.top_countries[0].country}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{netflixData.top_countries[0].count} Titles</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'retail' && (
          <div className="glass-panel" style={{ padding: '14px 20px', borderColor: 'rgba(0, 242, 254, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} color="#00f2fe" /> Online Retail Performance & Revenue Skylines
                </h2>
                <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Source: online_retail.csv (Cleaned B2C & B2B Orders)</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOTAL REVENUE</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#00f2fe' }}>${(retailData.total_revenue / 1000000).toFixed(2)}M</p>
                <p style={{ fontSize: '0.68rem', color: '#10b981' }}>Gross Sales</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOTAL ORDERS</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>{retailData.total_orders.toLocaleString()}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Invoices</p>
              </div>
        {activeTab === 'bebidas' && (
          <div className="glass-panel" style={{ padding: '14px 20px', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={18} color="#10b981" /> Colombia Beverage Regional Market
                </h2>
                <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Source: ventas_bebidas_colombia.csv (1,000 Transactions)</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOTAL SALES (COP)</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>${(bebidasData.total_revenue_cop / 1000000).toFixed(1)}M</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Pesos COP</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>UNITS SOLD</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>{bebidasData.total_units_sold.toLocaleString()}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Volume</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOP REGION</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>{bebidasData.regions[0].region}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>${(bebidasData.regions[0].revenue / 1000000).toFixed(1)}M COP</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>LEADING BRAND</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#e11d48' }}>{bebidasData.brands[0].brand}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{bebidasData.brands[0].units.toLocaleString()} Units</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'nexus' && (
          <div className="glass-panel" style={{ padding: '14px 20px', borderColor: 'rgba(245, 158, 11, 0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={18} color="#f59e0b" /> Cross-Dataset Nexus & Correlations
                </h2>
                <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>
                  Multi-Industry Correlation ({crossData.total_entities_analyzed.toLocaleString()} records synthesized)
                </p>
              </div>
              <span style={{ fontSize: '0.72rem', color: '#f59e0b', background: 'rgba(245, 158, 11, 0.15)', padding: '3px 10px', borderRadius: '14px' }}>
                Pearson r = {crossData.correlation_coefficient}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {crossData.nexus_references.map((ref) => (
                <div key={ref.id} className="glass-panel" style={{ padding: '10px 12px', fontSize: '0.72rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 700, color: '#f59e0b' }}>{ref.id}</span>
                    <span style={{ color: '#9ca3af' }}>{ref.source_file.slice(0, 15)}</span>
                  </div>
                  <p style={{ fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>{ref.key_entity}</p>
                  <p style={{ color: '#00f2fe', marginBottom: '4px' }}>{ref.metric_value}</p>
                  <p style={{ color: '#9ca3af', lineHeight: 1.3 }}>{ref.direct_correlation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>AVG ORDER VALUE</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>${retailData.avg_order_value.toFixed(2)}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>AOV</p>
              </div>
              <div className="glass-panel" style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>TOP MARKET</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#6366f1' }}>{retailData.country_breakdown[0].country}</p>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>${(retailData.country_breakdown[0].revenue / 1000000).toFixed(2)}M</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
