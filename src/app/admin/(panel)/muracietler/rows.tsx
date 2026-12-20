"use client";

import { useState, useTransition } from "react";
import { deleteLead, updateLead } from "../../actions";
import { STATUS } from "./status";

export type Lead = {
  id: number;
  name: string;
  phone: string;
  program: string | null;
  source: string;
  lang: string;
  status: string;
  note: string;
  when: string;
};

const SOURCE: Record<string, string> = { contact: "Əlaqə forması", trial: "Sınaq dərsi", chat: "Çat köməkçisi" };

function Row({ lead, programs, canDelete }: { lead: Lead; programs?: Record<string, string>; canDelete: boolean }) {
  const [status, setStatus] = useState(lead.status);
  const [note, setNote] = useState(lead.note);
  const [pending, start] = useTransition();
  const dirty = status !== lead.status || note !== lead.note;

  return (
    <tr>
      <td className="nowrap">
        <span className={`pill pill--${lead.status}`}>{STATUS[lead.status]}</span>
        <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
          {lead.when}
        </div>
      </td>
      <td>
        <b>{lead.name}</b>
        <div>
          <a className="tel" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
            {lead.phone}
          </a>
        </div>
      </td>
      <td>
        {lead.program ? (programs?.[lead.program] ?? lead.program) : <span className="muted">—</span>}
        <div className="muted" style={{ fontSize: 13 }}>
          {SOURCE[lead.source] ?? lead.source} · {lead.lang.toUpperCase()}
        </div>
      </td>
      <td>
        <form
          className="lead-edit"
          onSubmit={(e) => {
            e.preventDefault();
            start(() => updateLead(lead.id, status, note));
          }}
        >
          <label>
            <span className="sr">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {Object.entries(STATUS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr">Qeyd</span>
            <textarea rows={1} value={note} placeholder="Qeyd…" onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className="btn btn--sm" disabled={!dirty || pending}>
            {pending ? "…" : "Saxla"}
          </button>
        </form>
      </td>
      {canDelete && (
        <td>
          <button
            className="btn btn--danger btn--sm"
            disabled={pending}
            onClick={() => confirm(`${lead.name} müraciəti silinsin? Bu geri qaytarılmır.`) && start(() => deleteLead(lead.id))}
          >
            Sil
          </button>
        </td>
      )}
    </tr>
  );
}

export function LeadRows({ leads, programs, canDelete }: { leads: Lead[]; programs?: Record<string, string>; canDelete: boolean }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Status</th>
            <th>Ad və telefon</th>
            <th>Təlim</th>
            <th>Status və qeyd</th>
            {canDelete && (
              <th>
                <span className="sr">Sil</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {leads.map((l) => (
            // key-ə status daxildir ki, saxlandıqdan sonra sətir yeni dəyərlərlə yenidən qurulsun
            <Row key={`${l.id}-${l.status}-${l.note}`} lead={l} programs={programs} canDelete={canDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
