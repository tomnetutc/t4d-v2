import React from 'react';
import { NavLink } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div style={{ padding: '40px 32px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Hero */}
      <div
        style={{
          background: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
          borderRadius: '12px',
          padding: '48px 40px',
          color: 'white',
          marginBottom: '32px',
        }}
      >
        <div style={{ fontSize: '13px', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.75, marginBottom: '12px' }}>
          TOMNET / D-STOP Research
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 700, margin: '0 0 16px', lineHeight: 1.2 }}>
          T4 Survey Dashboard
        </h1>
        <p style={{ fontSize: '17px', opacity: 0.85, margin: '0 0 24px', lineHeight: 1.6, maxWidth: '600px' }}>
          Interactive data explorer for the Transformative Technologies in Transportation (T4) survey
          — a multi-metro study examining how emerging technologies are reshaping travel behavior
          and transportation attitudes.
        </p>
        <NavLink
          to="/attitudes"
          style={{
            display: 'inline-block',
            background: 'white',
            color: '#2c3e50',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '15px',
            textDecoration: 'none',
          }}
        >
          Explore Section 1: Attitudes &amp; Preferences
        </NavLink>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {[
          { value: '3,465', label: 'Survey Respondents' },
          { value: '730', label: 'Variables' },
          { value: '4', label: 'Metro Areas' },
          { value: '7', label: 'Survey Sections' },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: 'white',
              borderRadius: '10px',
              padding: '24px 20px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#2c3e50', marginBottom: '6px' }}>
              {stat.value}
            </div>
            <div style={{ fontSize: '13px', color: '#666' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Metro areas */}
      <div
        style={{
          background: 'white',
          borderRadius: '10px',
          padding: '28px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0, marginBottom: '20px' }}>
          Study Metro Areas
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {[
            { code: 'ASU', city: 'Phoenix, AZ', institution: 'Arizona State University' },
            { code: 'GT', city: 'Atlanta, GA', institution: 'Georgia Tech' },
            { code: 'USF', city: 'Tampa, FL', institution: 'Univ. of South Florida' },
            { code: 'UT', city: 'Austin, TX', institution: 'Univ. of Texas at Austin' },
          ].map((m) => (
            <div
              key={m.code}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '16px',
                background: '#f9f9f9',
              }}
            >
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#3498db', marginBottom: '4px' }}>{m.code}</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#2c3e50', marginBottom: '2px' }}>{m.city}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>{m.institution}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sections overview */}
      <div
        style={{
          background: 'white',
          borderRadius: '10px',
          padding: '28px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50', marginTop: 0, marginBottom: '16px' }}>
          Survey Sections
        </h2>
        {[
          { num: 1, label: 'Attitudes & Preferences', path: '/attitudes', available: true },
          { num: 2, label: 'Vehicles & Residential', path: null, available: false },
          { num: 3, label: 'Travel Patterns', path: null, available: false },
          { num: 4, label: 'Mobility Services', path: null, available: false },
          { num: 5, label: 'Autonomous Vehicles', path: null, available: false },
          { num: 6, label: 'Stated Preference', path: null, available: false },
          { num: 7, label: 'Sample Characteristics', path: null, available: false },
        ].map((s) => (
          <div
            key={s.num}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: s.available ? '#2c3e50' : '#dde',
                color: s.available ? 'white' : '#999',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '14px',
                flexShrink: 0,
                marginRight: '16px',
              }}
            >
              {s.num}
            </div>
            <div style={{ flexGrow: 1, fontSize: '14px', color: s.available ? '#2c3e50' : '#999', fontWeight: s.available ? 500 : 400 }}>
              {s.label}
            </div>
            {s.available && s.path ? (
              <NavLink
                to={s.path}
                style={{
                  fontSize: '13px',
                  color: '#3498db',
                  textDecoration: 'none',
                  fontWeight: 600,
                  padding: '6px 14px',
                  border: '1px solid #3498db',
                  borderRadius: '6px',
                }}
              >
                View
              </NavLink>
            ) : (
              <span
                style={{
                  fontSize: '12px',
                  color: '#aaa',
                  padding: '4px 10px',
                  background: '#f5f5f5',
                  borderRadius: '4px',
                }}
              >
                Coming Soon
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
