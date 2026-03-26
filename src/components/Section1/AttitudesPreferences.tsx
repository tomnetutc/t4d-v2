import React, { useEffect, useState, useMemo } from 'react';
import {
  loadSurveyData,
  computeLikertCounts,
  computeMeanStd,
  SurveyRow,
  MISSING,
} from '../../utils/dataLoader';
import { DivergingLikertChart, ChartVariable } from '../charts/DivergingLikertChart';

// ────────────────────────────────────────────────────────────
// Cluster definitions
// ────────────────────────────────────────────────────────────
interface VariableDef {
  key: string;
  shortLabel: string;
  fullQuestion: string;
}

interface ClusterDef {
  name: string;
  variables: VariableDef[];
}

const CLUSTERS: ClusterDef[] = [
  {
    name: 'Cluster 1: Environmental Attitudes',
    variables: [
      {
        key: 'att_gastax',
        shortLabel: 'Raise gas tax for environment',
        fullQuestion:
          'The government should raise the gas tax to help reduce the negative impacts of transportation on the environment.',
      },
      {
        key: 'att_lesspol',
        shortLabel: 'Use less polluting transport',
        fullQuestion:
          'I am committed to using a less polluting means of transportation (e.g., walking, biking, and public transit) as much as possible.',
      },
      {
        key: 'att_environfriend',
        shortLabel: 'Environmentally-friendly lifestyle',
        fullQuestion: 'I am committed to an environmentally-friendly lifestyle.',
      },
    ],
  },
  {
    name: 'Cluster 2: Residential Preferences',
    variables: [
      {
        key: 'att_mixuse',
        shortLabel: 'Mixed-use neighborhood',
        fullQuestion:
          'I like the idea of having stores, restaurants, and offices mixed among the homes in my neighborhood.',
      },
      {
        key: 'att_closetransit',
        shortLabel: 'Live close to transit',
        fullQuestion:
          "I prefer to live close to transit, even if it means I'll have a smaller home and live in a more densely populated area.",
      },
      {
        key: 'att_spachome',
        shortLabel: 'Spacious home over transit access',
        fullQuestion:
          'I prefer to live in a spacious home, even if it is farther from public transportation or many places I go.',
      },
    ],
  },
  {
    name: 'Cluster 3: Personality & Social Comfort',
    variables: [
      {
        key: 'att_shopstore',
        shortLabel: 'Shop in-store over online',
        fullQuestion: 'I prefer to shop in a store rather than online.',
      },
      {
        key: 'att_onething',
        shortLabel: 'Prefer one task at a time',
        fullQuestion: 'I prefer to do one thing at a time.',
      },
      {
        key: 'att_newanddif',
        shortLabel: 'Like new and different things',
        fullQuestion: 'I like trying things that are new and different.',
      },
      {
        key: 'att_uncomf',
        shortLabel: 'Uncomfortable around strangers',
        fullQuestion: 'I feel uncomfortable around people I do not know.',
      },
    ],
  },
  {
    name: 'Cluster 4: Technology Savviness & Connectivity',
    variables: [
      {
        key: 'att_firsttech',
        shortLabel: 'Early technology adopter',
        fullQuestion: 'I like to be among the first people to have the latest technology.',
      },
      {
        key: 'att_techfrus',
        shortLabel: 'Frustrated by new technology',
        fullQuestion: 'Learning how to use new technologies is often frustrating for me.',
      },
      {
        key: 'att_intercon',
        shortLabel: 'Internet connectivity important',
        fullQuestion:
          'Having internet connectivity everywhere I go is important to me.',
      },
      {
        key: 'att_sharperinfo',
        shortLabel: 'Concerned about data privacy',
        fullQuestion:
          'Sharing my personal information or location via internet-enabled devices concerns me a lot.',
      },
    ],
  },
  {
    name: 'Cluster 5: General Transportation Attitudes',
    variables: [
      {
        key: 'att_pubtrans',
        shortLabel: 'Public transit is reliable',
        fullQuestion:
          'Public transit is a reliable means of transportation for my daily travel needs.',
      },
      {
        key: 'att_travrout',
        shortLabel: 'Satisfied with travel routine',
        fullQuestion: 'My daily travel routine is generally satisfactory.',
      },
      {
        key: 'att_congest',
        shortLabel: 'Congestion bothers me',
        fullQuestion: 'The level of congestion during my daily travel bothers me.',
      },
      {
        key: 'att_alterdrive',
        shortLabel: 'No alternatives to driving',
        fullQuestion:
          'Most of the time, I have no reasonable alternatives to driving.',
      },
      {
        key: 'att_motsick',
        shortLabel: 'Motion sickness while reading',
        fullQuestion:
          'I tend to feel sick if I read while in a moving vehicle.',
      },
      {
        key: 'att_carcrash',
        shortLabel: 'Car crashes are unavoidable',
        fullQuestion:
          'Car crash deaths are an unfortunate but unavoidable part of a modern, efficient transportation system.',
      },
    ],
  },
  {
    name: 'Cluster 6: Driving & Car Ownership',
    variables: [
      {
        key: 'att_carown',
        shortLabel: 'Like owning my own car',
        fullQuestion: 'I definitely like the idea of owning my own car.',
      },
      {
        key: 'att_carquality',
        shortLabel: 'Quality over brand for cars',
        fullQuestion:
          'The reliability and quality of a car are more important than its brand.',
      },
      {
        key: 'att_prefdriv',
        shortLabel: 'Prefer driving over being passenger',
        fullQuestion:
          'When traveling in a vehicle, I prefer to be a driver rather than a passenger.',
      },
      {
        key: 'att_rentcar',
        shortLabel: 'Fine renting car to strangers',
        fullQuestion:
          'I would be fine with renting out my car to people I do not know.',
      },
    ],
  },
  {
    name: 'Cluster 7: Time Sensitivity',
    variables: [
      {
        key: 'att_timeuse',
        shortLabel: 'Make good use of travel time',
        fullQuestion:
          'I try to make good use of the time I spend traveling.',
      },
      {
        key: 'att_transtime',
        shortLabel: 'Travel time as useful transition',
        fullQuestion:
          'The time spent traveling to places provides a useful transition between activities.',
      },
      {
        key: 'att_busy',
        shortLabel: 'Too busy for leisure',
        fullQuestion: 'I am too busy to do many of the things I like to do.',
      },
      {
        key: 'att_wait',
        shortLabel: 'Waiting as useful pause',
        fullQuestion: 'Having to wait can be a useful pause in a busy day.',
      },
    ],
  },
];

// ────────────────────────────────────────────────────────────
// Filter state
// ────────────────────────────────────────────────────────────
const ALL_METROS = ['ASU', 'GT', 'USF', 'UT'];
const METRO_LABELS: Record<string, string> = {
  ASU: 'ASU (Phoenix)',
  GT: 'GT (Atlanta)',
  USF: 'USF (Tampa)',
  UT: 'UT (Austin)',
};

const ALL_GENDERS = ['Female', 'Male', 'Other', 'Prefer not to answer'];
const ALL_AGE_GROUPS = [
  '18-30 years',
  '31-40 years',
  '41-50 years',
  '51-60 years',
  '61-70 years',
  '71+ years',
];

interface Filters {
  metroAreas: string[];
  genders: string[];
  ageGroups: string[];
}

// ────────────────────────────────────────────────────────────
// Helper: filter rows
// ────────────────────────────────────────────────────────────
function filterData(data: SurveyRow[], filters: Filters): SurveyRow[] {
  return data.filter((row) => {
    if (!filters.metroAreas.includes(row.SurveyInstitution)) return false;
    // gender: skip "Seen but not answered"
    if (row.gender !== MISSING && !filters.genders.includes(row.gender)) return false;
    // age: skip "Seen but not answered"
    if (row.AgeGroup1 !== MISSING && !filters.ageGroups.includes(row.AgeGroup1)) return false;
    return true;
  });
}

// ────────────────────────────────────────────────────────────
// Checkbox group helper component
// ────────────────────────────────────────────────────────────
interface CheckGroupProps {
  title: string;
  options: string[];
  labels?: Record<string, string>;
  selected: string[];
  onChange: (selected: string[]) => void;
}

const CheckGroup: React.FC<CheckGroupProps> = ({ title, options, labels, selected, onChange }) => {
  const allChecked = options.every((o) => selected.includes(o));
  const toggleAll = () => onChange(allChecked ? [] : [...options]);
  const toggleOne = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <div
        style={{
          fontSize: '11px',
          fontWeight: 700,
          color: '#555',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
          marginBottom: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{title}</span>
        <button
          onClick={toggleAll}
          style={{
            background: 'none',
            border: 'none',
            color: '#3498db',
            fontSize: '11px',
            cursor: 'pointer',
            padding: 0,
            fontWeight: 600,
          }}
        >
          {allChecked ? 'None' : 'All'}
        </button>
      </div>
      {options.map((opt) => (
        <label
          key={opt}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: '#333',
            marginBottom: '6px',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <input
            type="checkbox"
            checked={selected.includes(opt)}
            onChange={() => toggleOne(opt)}
            style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#2c3e50' }}
          />
          {labels ? labels[opt] || opt : opt}
        </label>
      ))}
    </div>
  );
};

// ────────────────────────────────────────────────────────────
// Summary Stats Table
// ────────────────────────────────────────────────────────────
interface SummaryTableProps {
  variables: VariableDef[];
  data: SurveyRow[];
}

const SummaryTable: React.FC<SummaryTableProps> = ({ variables, data }) => {
  const rows = variables.map((v) => {
    const stats = computeMeanStd(data, v.key);
    return { ...v, ...stats };
  });

  return (
    <div style={{ overflowX: 'auto', marginTop: '12px', marginBottom: '20px' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
          background: '#fafafa',
          borderRadius: '6px',
          overflow: 'hidden',
          border: '1px solid #e0e0e0',
        }}
      >
        <thead>
          <tr style={{ background: '#2c3e50', color: 'white' }}>
            <th style={{ textAlign: 'left', padding: '10px 14px', fontWeight: 600 }}>Variable</th>
            <th style={{ textAlign: 'center', padding: '10px 14px', fontWeight: 600 }}>Mean</th>
            <th style={{ textAlign: 'center', padding: '10px 14px', fontWeight: 600 }}>Std Dev</th>
            <th style={{ textAlign: 'center', padding: '10px 14px', fontWeight: 600 }}>N</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.key}
              style={{ background: i % 2 === 0 ? 'white' : '#f5f5f5' }}
            >
              <td style={{ padding: '9px 14px', color: '#333' }}>{row.shortLabel}</td>
              <td style={{ padding: '9px 14px', textAlign: 'center', color: '#2c3e50', fontWeight: 600 }}>
                {row.n > 0 ? row.mean.toFixed(2) : '—'}
              </td>
              <td style={{ padding: '9px 14px', textAlign: 'center', color: '#555' }}>
                {row.n > 0 ? row.std.toFixed(2) : '—'}
              </td>
              <td style={{ padding: '9px 14px', textAlign: 'center', color: '#555' }}>
                {row.n > 0 ? row.n.toLocaleString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: '11px', color: '#888', marginTop: '6px' }}>
        Scale: 1 = Strongly Disagree, 2 = Somewhat Disagree, 3 = Neutral, 4 = Somewhat Agree, 5 = Strongly Agree
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────────────────
// Main component
// ────────────────────────────────────────────────────────────
const AttitudesPreferences: React.FC = () => {
  const [allData, setAllData] = useState<SurveyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    metroAreas: [...ALL_METROS],
    genders: [...ALL_GENDERS],
    ageGroups: [...ALL_AGE_GROUPS],
  });
  const [showStats, setShowStats] = useState<Record<number, boolean>>({});
  const [infoHover, setInfoHover] = useState(false);
  const [infoRect, setInfoRect] = useState<{ top: number; right: number } | null>(null);
  const infoIconRef = React.useRef<HTMLSpanElement>(null);

  // Load data
  useEffect(() => {
    loadSurveyData()
      .then((data) => {
        setAllData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load survey data. ' + String(err));
        setLoading(false);
      });
  }, []);

  // Filter
  const filteredData = useMemo(() => filterData(allData, filters), [allData, filters]);

  // Build chart variables per cluster
  const clusterChartData = useMemo(
    () =>
      CLUSTERS.map((cluster) => ({
        ...cluster,
        chartVars: cluster.variables.map((v) => ({
          key: v.key,
          shortLabel: v.shortLabel,
          fullQuestion: v.fullQuestion,
          counts: computeLikertCounts(filteredData, v.key),
        })) as ChartVariable[],
      })),
    [filteredData]
  );

  const toggleStats = (idx: number) => {
    setShowStats((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // ── Loading state ──
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: '20px',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            border: '4px solid #e0e0e0',
            borderTopColor: '#2c3e50',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <div style={{ fontSize: '16px', color: '#555' }}>Loading survey data (34 MB)&hellip;</div>
        <div style={{ fontSize: '13px', color: '#888' }}>This may take a few seconds.</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#c0392b' }}>
        <strong>Error:</strong> {error}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100%' }}>
      {/* ── Filter sidebar ── */}
      <div
        style={{
          width: '220px',
          flexShrink: 0,
          background: 'white',
          borderRight: '1px solid #e0e0e0',
          padding: '24px 16px',
          overflowY: 'auto',
          height: 'calc(100vh - 56px)',
          position: 'sticky',
          top: 0,
        }}
      >
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#2c3e50', marginBottom: '20px' }}>
          Filters
        </div>

        <CheckGroup
          title="Metro Area"
          options={ALL_METROS}
          labels={METRO_LABELS}
          selected={filters.metroAreas}
          onChange={(v) => setFilters((f) => ({ ...f, metroAreas: v }))}
        />

        <CheckGroup
          title="Gender"
          options={ALL_GENDERS}
          selected={filters.genders}
          onChange={(v) => setFilters((f) => ({ ...f, genders: v }))}
        />

        <CheckGroup
          title="Age Group"
          options={ALL_AGE_GROUPS}
          selected={filters.ageGroups}
          onChange={(v) => setFilters((f) => ({ ...f, ageGroups: v }))}
        />

        {/* N count */}
        <div
          style={{
            marginTop: '12px',
            padding: '12px',
            background: '#f0f4f8',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#2c3e50' }}>
            {filteredData.length.toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>respondents</div>
        </div>

        {/* Reset button */}
        <button
          onClick={() =>
            setFilters({
              metroAreas: [...ALL_METROS],
              genders: [...ALL_GENDERS],
              ageGroups: [...ALL_AGE_GROUPS],
            })
          }
          style={{
            width: '100%',
            marginTop: '12px',
            padding: '8px',
            background: '#2c3e50',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Reset Filters
        </button>
      </div>

      {/* ── Main content ── */}
      <div style={{ flex: 1, padding: '28px 32px', minWidth: 0 }}>
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#2c3e50', margin: '0 0 6px' }}>
            Section 1: Attitudes &amp; Preferences
          </h1>
          <p style={{ fontSize: '14px', color: '#666', margin: 0, lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
            <span>
              Diverging stacked bar charts showing Likert-scale responses (1 = Strongly Disagree, 5 = Strongly Agree).
              Disagrees extend left, agrees extend right. Neutral is split across the center line.
              Hover over bars for exact percentages.
            </span>
            <span
              ref={infoIconRef}
              style={{
                flexShrink: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: '#d0d8e0',
                color: '#555',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'help',
                fontStyle: 'normal',
                lineHeight: 1,
                marginTop: '2px',
                userSelect: 'none',
              }}
              onMouseEnter={() => {
                if (infoIconRef.current) {
                  const r = infoIconRef.current.getBoundingClientRect();
                  setInfoRect({ top: r.bottom + 6, right: window.innerWidth - r.right });
                }
                setInfoHover(true);
              }}
              onMouseLeave={() => setInfoHover(false)}
            >
              i
            </span>
          </p>
        </div>

        {/* Clusters */}
        {clusterChartData.map((cluster, idx) => (
          <div
            key={idx}
            style={{
              background: 'white',
              borderRadius: '10px',
              padding: '24px 28px',
              marginBottom: '24px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
            }}
          >
            <DivergingLikertChart
              variables={cluster.chartVars}
              title={cluster.name}
            />

            {/* Summary stats toggle */}
            <button
              onClick={() => toggleStats(idx)}
              style={{
                background: showStats[idx] ? '#2c3e50' : 'white',
                color: showStats[idx] ? 'white' : '#2c3e50',
                border: '1px solid #2c3e50',
                borderRadius: '6px',
                padding: '7px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{showStats[idx] ? 'Hide' : 'Show'} Summary Statistics</span>
              <span style={{ fontSize: '10px' }}>{showStats[idx] ? '▲' : '▼'}</span>
            </button>

            {showStats[idx] && (
              <SummaryTable variables={cluster.variables} data={filteredData} />
            )}
          </div>
        ))}
      </div>

      {/* Info icon tooltip — fixed to viewport so it never overflows */}
      {infoHover && infoRect && (
        <div style={{
          position: 'fixed',
          top: infoRect.top,
          right: infoRect.right,
          background: 'white',
          border: '1px solid #ddd',
          borderRadius: '7px',
          padding: '10px 14px',
          fontSize: '12px',
          lineHeight: '1.6',
          color: '#333',
          boxShadow: '0 4px 16px rgba(0,0,0,0.13)',
          width: '280px',
          zIndex: 10000,
          pointerEvents: 'none',
        }}>
          In this chart, disagree responses extend left and agree responses extend right from the center line. The neutral category is split equally across the center. Each bar represents one survey question.
        </div>
      )}
    </div>
  );
};

export default AttitudesPreferences;
