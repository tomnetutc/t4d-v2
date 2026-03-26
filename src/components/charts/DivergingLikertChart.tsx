import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { LikertCounts } from '../../utils/dataLoader';

export interface ChartVariable {
  key: string;
  shortLabel: string;
  fullQuestion: string;
  counts: LikertCounts;
}

interface Props {
  variables: ChartVariable[];
  title: string;
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  content: string;
}

const COLORS = {
  stronglyDisagree: '#c0392b',
  somewhatDisagree: '#e74c3c',
  neutral: '#bdc3c7',
  somewhatAgree: '#3498db',
  stronglyAgree: '#2471a3',
};

export const DivergingLikertChart: React.FC<Props> = ({ variables, title }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    content: '',
  });

  const drawChart = useCallback(() => {
    if (!svgRef.current || !containerRef.current || variables.length === 0) return;

    const container = containerRef.current;
    const containerWidth = container.clientWidth || 800;

    const margin = { top: 20, right: 40, bottom: 50, left: 230 };
    const barHeight = 34;
    const barPad = 12;
    const innerHeight = variables.length * (barHeight + barPad);
    const height = innerHeight + margin.top + margin.bottom;
    const width = containerWidth;
    const innerWidth = width - margin.left - margin.right;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X scale: -100% to 100%
    const xScale = d3.scaleLinear().domain([-100, 100]).range([0, innerWidth]);

    // Y scale
    const yScale = d3
      .scaleBand()
      .domain(variables.map((v) => v.key))
      .range([0, innerHeight])
      .padding(0.25);

    // Grid lines (light)
    g.append('g')
      .attr('class', 'grid')
      .selectAll('line.grid')
      .data([-80, -60, -40, -20, 0, 20, 40, 60, 80])
      .enter()
      .append('line')
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', (d) => (d === 0 ? '#555' : '#e0e0e0'))
      .attr('stroke-width', (d) => (d === 0 ? 1.5 : 1))
      .attr('stroke-dasharray', (d) => (d === 0 ? '4,2' : '2,2'));

    // X-axis
    const xAxis = d3
      .axisBottom(xScale)
      .tickValues([-100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100])
      .tickFormat((d) => `${Math.abs(+d)}%`);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .style('font-size', '11px')
      .style('fill', '#555');

    // X-axis labels
    g.append('text')
      .attr('x', xScale(-50))
      .attr('y', innerHeight + 40)
      .attr('text-anchor', 'middle')
      .style('font-size', '11px')
      .style('fill', '#c0392b')
      .text('← Disagree');

    g.append('text')
      .attr('x', xScale(50))
      .attr('y', innerHeight + 40)
      .attr('text-anchor', 'middle')
      .style('font-size', '11px')
      .style('fill', '#2471a3')
      .text('Agree →');

    // Y-axis labels
    variables.forEach((v) => {
      const y = (yScale(v.key) ?? 0) + yScale.bandwidth() / 2;
      const label =
        v.shortLabel.length > 34
          ? v.shortLabel.substring(0, 34) + '\u2026'
          : v.shortLabel;
      g.append('text')
        .attr('x', -12)
        .attr('y', y)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'end')
        .style('font-size', '12px')
        .style('fill', '#333')
        .text(label);
    });

    // Draw bars
    variables.forEach((v) => {
      const { counts } = v;
      if (counts.total === 0) return;

      const pSD = (counts.stronglyDisagree / counts.total) * 100;
      const pD = (counts.somewhatDisagree / counts.total) * 100;
      const pN = (counts.neutral / counts.total) * 100;
      const pA = (counts.somewhatAgree / counts.total) * 100;
      const pSA = (counts.stronglyAgree / counts.total) * 100;

      const y = yScale(v.key) ?? 0;
      const bh = yScale.bandwidth();

      // Left side goes: SD (outermost), D, N/2 (closest to center)
      // Right side goes: N/2 (closest to center), A, SA (outermost)
      const leftStart = -(pSD + pD + pN / 2);

      const segments = [
        {
          label: 'Strongly Disagree',
          pct: pSD,
          color: COLORS.stronglyDisagree,
          start: leftStart,
        },
        {
          label: 'Somewhat Disagree',
          pct: pD,
          color: COLORS.somewhatDisagree,
          start: leftStart + pSD,
        },
        {
          label: 'Neutral (left half)',
          pct: pN / 2,
          color: COLORS.neutral,
          start: -(pN / 2),
        },
        {
          label: 'Neutral (right half)',
          pct: pN / 2,
          color: COLORS.neutral,
          start: 0,
        },
        {
          label: 'Somewhat Agree',
          pct: pA,
          color: COLORS.somewhatAgree,
          start: pN / 2,
        },
        {
          label: 'Strongly Agree',
          pct: pSA,
          color: COLORS.stronglyAgree,
          start: pN / 2 + pA,
        },
      ];

      const barGroup = g.append('g').attr('class', 'bar-group');

      const tooltipContent = `
        <strong style="display:block;margin-bottom:4px">${v.fullQuestion}</strong>
        <span style="color:#888">N = ${counts.total.toLocaleString()}</span><br/>
        <span style="color:${COLORS.stronglyDisagree}">&#9632;</span> Strongly Disagree: ${pSD.toFixed(1)}%<br/>
        <span style="color:${COLORS.somewhatDisagree}">&#9632;</span> Somewhat Disagree: ${pD.toFixed(1)}%<br/>
        <span style="color:${COLORS.neutral}">&#9632;</span> Neutral: ${pN.toFixed(1)}%<br/>
        <span style="color:${COLORS.somewhatAgree}">&#9632;</span> Somewhat Agree: ${pA.toFixed(1)}%<br/>
        <span style="color:${COLORS.stronglyAgree}">&#9632;</span> Strongly Agree: ${pSA.toFixed(1)}%
      `;

      segments.forEach((seg) => {
        if (seg.pct <= 0) return;
        const x1 = xScale(seg.start);
        const x2 = xScale(seg.start + seg.pct);
        const rectWidth = Math.abs(x2 - x1);
        if (rectWidth < 0.5) return;

        barGroup
          .append('rect')
          .attr('x', Math.min(x1, x2))
          .attr('y', y)
          .attr('width', rectWidth)
          .attr('height', bh)
          .attr('fill', seg.color)
          .attr('opacity', 0.88)
          .style('cursor', 'pointer')
          .on('mouseover', function (event: MouseEvent) {
            d3.select(this).attr('opacity', 1).attr('stroke', '#333').attr('stroke-width', '0.5');
            setTooltip({
              visible: true,
              x: event.clientX,
              y: event.clientY,
              content: tooltipContent,
            });
          })
          .on('mousemove', function (event: MouseEvent) {
            setTooltip((t) => ({
              ...t,
              x: event.clientX,
              y: event.clientY,
            }));
          })
          .on('mouseout', function () {
            d3.select(this).attr('opacity', 0.88).attr('stroke', 'none');
            setTooltip((t) => ({ ...t, visible: false }));
          });
      });

      // Percentage labels inside bars — show if segment is wide enough (>= 35px)
      // Neutral uses full pN width centered at x=0; others use their own center
      const labelSegments: { pct: number; x: number; color: string }[] = [
        { pct: pSD, x: leftStart + pSD / 2, color: 'white' },
        { pct: pD, x: leftStart + pSD + pD / 2, color: 'white' },
        { pct: pN, x: 0, color: '#555' }, // full neutral width, centered on axis
        { pct: pA, x: pN / 2 + pA / 2, color: 'white' },
        { pct: pSA, x: pN / 2 + pA + pSA / 2, color: 'white' },
      ];

      labelSegments.forEach((ls) => {
        if (ls.pct < 3) return;
        const px = xScale(ls.x);
        const segWidthPx = Math.abs(xScale(ls.x + ls.pct / 2) - xScale(ls.x - ls.pct / 2));
        if (segWidthPx < 35) return;
        barGroup
          .append('text')
          .attr('x', px)
          .attr('y', y + bh / 2)
          .attr('dy', '0.35em')
          .attr('text-anchor', 'middle')
          .style('font-size', '10px')
          .style('font-weight', '600')
          .style('fill', ls.color)
          .style('pointer-events', 'none')
          .text(`${ls.pct.toFixed(0)}%`);
      });
    });
  }, [variables]);

  // Draw on mount and data change
  useEffect(() => {
    drawChart();
  }, [drawChart]);

  // Redraw on resize
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(() => {
      drawChart();
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [drawChart]);

  return (
    <div style={{ marginBottom: '48px' }}>
      <h3
        style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '16px',
          fontWeight: 600,
          marginBottom: '12px',
          color: '#2c3e50',
          paddingBottom: '8px',
          borderBottom: '2px solid #e0e0e0',
        }}
      >
        {title}
      </h3>
      <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
        <svg ref={svgRef} style={{ width: '100%', display: 'block', overflow: 'visible' }} />

        {/* Tooltip — uses fixed + viewport clientX/Y so it follows cursor correctly */}
        {tooltip.visible && (
          <div
            style={{
              position: 'fixed',
              left: tooltip.x + 18,
              top: tooltip.y - 14,
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: '7px',
              padding: '10px 14px',
              fontSize: '12px',
              pointerEvents: 'none',
              boxShadow: '0 4px 18px rgba(0,0,0,0.13)',
              maxWidth: '350px',
              zIndex: 9999,
              lineHeight: '1.7',
              color: '#333',
            }}
            dangerouslySetInnerHTML={{ __html: tooltip.content }}
          />
        )}
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: '20px',
          flexWrap: 'wrap',
          marginTop: '10px',
          justifyContent: 'center',
          padding: '8px 0',
        }}
      >
        {[
          { color: COLORS.stronglyDisagree, label: 'Strongly Disagree' },
          { color: COLORS.somewhatDisagree, label: 'Somewhat Disagree' },
          { color: COLORS.neutral, label: 'Neutral' },
          { color: COLORS.somewhatAgree, label: 'Somewhat Agree' },
          { color: COLORS.stronglyAgree, label: 'Strongly Agree' },
        ].map((item) => (
          <div
            key={item.label}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#444' }}
          >
            <div
              style={{
                width: '14px',
                height: '14px',
                background: item.color,
                borderRadius: '2px',
                flexShrink: 0,
              }}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
