import React from 'react'
import { Card, Theme, visualURI } from '../lib/model'

export default function CardView({ card, theme, index }: { card: Card; theme: Theme; index?: number }) {
  const maxChart = Math.max(1, ...(card.chart?.map(c => c.value) ?? [1]))
  return (
    <article className="gcard" style={{ background: theme.bg, color: theme.text, borderColor: theme.surface }}>
      {card.type === 'title' && (
        <>
          <img className="gcard-bgimg" src={card.image ?? visualURI(card.seed, theme.accent, theme.accent2)} alt="" aria-hidden />
          <div className="gcard-shade" style={{ background: `linear-gradient(to left, ${theme.bg}2E 0%, ${theme.bg}D9 62%, ${theme.bg}F5 100%)` }} aria-hidden />
        </>
      )}
      <div className="gcard-glow" style={{ background: theme.gradient }} aria-hidden />
      <div className="gcard-inner">
        {index !== undefined && <span className="gcard-num" style={{ color: theme.muted }}>{String(index + 1).padStart(2, '0')}</span>}
        {card.type === 'title' ? (
          <div className="gcard-title-wrap">
            <h2>{card.title}</h2>
            {card.subtitle && <p className="gcard-sub" style={{ color: theme.accent }}>{card.subtitle}</p>}
            {card.body[0] && <p style={{ color: theme.muted }}>{card.body[0]}</p>}
          </div>
        ) : (
          <>
            <h3>{card.title}</h3>
            {card.type === 'quote' && card.quote ? (
              <blockquote>
                <p>“{card.quote}”</p>
                {card.quoteAuthor && <cite style={{ color: theme.muted }}>— {card.quoteAuthor}</cite>}
              </blockquote>
            ) : card.type === 'stats' && card.stats ? (
              <div className="gcard-stats">
                {card.stats.map((s, i) => (
                  <div key={i} className="gstat" style={{ background: theme.surface }}>
                    <strong style={{ color: theme.accent }}>{s.value}</strong>
                    <span style={{ color: theme.muted }}>{s.label}</span>
                  </div>
                ))}
              </div>
            ) : card.type === 'chart' && card.chart ? (
              <div className="gcard-chart" dir="ltr">
                {card.chart.map((c, i) => (
                  <div key={i} className="gchart-col">
                    <div className="gchart-barwrap">
                      <div className="gchart-bar" style={{ height: `${Math.max(6, (c.value / maxChart) * 100)}%`, background: theme.gradient }} />
                    </div>
                    <span style={{ color: theme.muted }}>{c.label}</span>
                    <b>{c.value}</b>
                  </div>
                ))}
              </div>
            ) : card.type === 'table' && card.tableHead ? (
              <table className="gtable">
                <thead><tr>{card.tableHead.map((h, i) => <th key={i} style={{ background: theme.surface }}>{h}</th>)}</tr></thead>
                <tbody>{(card.tableRows ?? []).map((r, ri) => (
                  <tr key={ri}>{r.map((cell, ci) => <td key={ci} style={{ color: theme.muted }}>{cell}</td>)}</tr>
                ))}</tbody>
              </table>
            ) : card.type === 'imageText' ? (
              <div className="gcard-imageText">
                <img src={card.image ?? visualURI(card.seed, theme.accent, theme.accent2)} alt="" />
                <ul>{card.body.map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            ) : card.type === 'twoColumn' ? (
              <div className="gcard-two">
                {card.body.map((b, i) => (
                  <div key={i} className="gcard-col" style={{ background: theme.surface }}>
                    <span className="gcard-col-tag" style={{ background: theme.gradient }}>{i === 0 ? 'أ / A' : 'ب / B'}</span>
                    <p>{b}</p>
                  </div>
                ))}
              </div>
            ) : card.type === 'timeline' ? (
              <ol className="gtimeline">
                {card.body.map((b, i) => (
                  <li key={i}>
                    <span className="gt-dot" style={{ background: theme.gradient }} aria-hidden />
                    <p>{b}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="gbullets">
                {card.body.map((b, i) => <li key={i}><span className="gb-dot" style={{ background: theme.accent }} aria-hidden />{b}</li>)}
              </ul>
            )}
          </>
        )}
      </div>
    </article>
  )
}
