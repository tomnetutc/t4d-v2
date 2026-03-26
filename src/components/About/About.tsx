import React from 'react';

const About: React.FC = () => {
  return (
    <div style={{ padding: '40px 32px', maxWidth: '860px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#2c3e50', marginTop: 0, marginBottom: '8px' }}>
        About the T4 Survey
      </h1>
      <div style={{ height: '3px', width: '60px', background: '#3498db', marginBottom: '28px', borderRadius: '2px' }} />

      <div style={{ background: 'white', borderRadius: '10px', padding: '32px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0 }}>Project Overview</h2>
        <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#444', margin: 0 }}>
          The Transformative Technologies in Transportation (T4) survey is a large-scale multi-metro
          study conducted under the TOMNET University Transportation Center and D-STOP research
          initiative. The survey was designed to understand how emerging and disruptive transportation
          technologies — including autonomous vehicles, ride-hailing services, and connected mobility —
          are reshaping travel behavior, attitudes, and residential preferences across major U.S.
          metropolitan areas.
        </p>
      </div>

      <div style={{ background: 'white', borderRadius: '10px', padding: '32px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0 }}>Data Collection</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {[
            { label: 'Total Respondents', value: '3,465' },
            { label: 'Total Variables', value: '730' },
            { label: 'Survey Mode', value: 'Online panel' },
            { label: 'Metro Areas', value: '4 (Phoenix, Atlanta, Tampa, Austin)' },
          ].map((item) => (
            <div key={item.label} style={{ borderLeft: '3px solid #3498db', paddingLeft: '16px' }}>
              <div style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                {item.label}
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#2c3e50' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '10px', padding: '32px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0 }}>Survey Sections</h2>
        <ul style={{ margin: 0, padding: '0 0 0 20px', fontSize: '15px', lineHeight: 2, color: '#444' }}>
          <li><strong>Section 1:</strong> Attitudes &amp; Preferences — Environmental, residential, technology, and travel attitudes (Likert scale)</li>
          <li><strong>Section 2:</strong> Vehicles &amp; Residential — Vehicle ownership, residential location decisions</li>
          <li><strong>Section 3:</strong> Travel Patterns — Daily travel mode use and frequency</li>
          <li><strong>Section 4:</strong> Mobility Services — Ride-hailing, bike-share, and micromobility adoption</li>
          <li><strong>Section 5:</strong> Autonomous Vehicles — AV awareness, trust, and adoption intentions</li>
          <li><strong>Section 6:</strong> Stated Preference — Choice experiments for future mobility scenarios</li>
          <li><strong>Section 7:</strong> Sample Characteristics — Demographics and socioeconomics</li>
        </ul>
      </div>

      <div style={{ background: 'white', borderRadius: '10px', padding: '32px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0 }}>Research Centers</h2>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {[
            { name: 'TOMNET', full: 'Transportation, Mobility, and Equity Network', url: 'https://tomnetutc.org' },
            { name: 'D-STOP', full: 'Data-Supported Transportation Operations and Planning', url: 'https://d-stop.org' },
          ].map((center) => (
            <div
              key={center.name}
              style={{
                flex: '1',
                minWidth: '240px',
                background: '#f8f9fa',
                borderRadius: '8px',
                padding: '20px',
                border: '1px solid #e0e0e0',
              }}
            >
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#2c3e50', marginBottom: '6px' }}>{center.name}</div>
              <div style={{ fontSize: '13px', color: '#555', lineHeight: 1.5, marginBottom: '10px' }}>{center.full}</div>
              <a
                href={center.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '13px', color: '#3498db', fontWeight: 600 }}
              >
                {center.url.replace('https://', '')} &rarr;
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
