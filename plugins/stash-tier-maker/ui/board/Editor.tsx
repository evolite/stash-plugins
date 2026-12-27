import { ActionButton } from '../controls';
import { Modal } from '../Modal';
import { type Tier, uid } from '../model';
import { api, createElement, useState } from '@shared/stash';

export function addTier(tiers: Tier[], i: number) {
  return [
    ...tiers.slice(0, i),
    { name: tiers[i].name + '+', color: tiers[i].color, id: uid() },
    ...tiers.slice(i),
  ];
}

export function Editor({ board, save, close }: any) {
  const [tiers, set] = useState(board.tiers),
    [dest, setDest] = useState<Record<string, string>>({});
  const change = (i: number, fields: any) =>
    set(tiers.map((r: Tier, j: number) => (i === j ? { ...r, ...fields } : r)));
  const swap = (i: number, j: number) =>
    set(tiers.map((_: Tier, k: number) => tiers[k === i ? j : k === j ? i : k]));
  const missing = board.tiers.filter(
    (t: Tier) => board.rows[t.id].length && !tiers.some((v: Tier) => t.id === v.id),
  );
  const valid =
    tiers.every((t: Tier) => t.name.trim()) &&
    missing.every((t: Tier) => tiers.some((v: Tier) => v.id === dest[t.id]));
  const { Form } = api.libraries.Bootstrap;
  return (
    <Modal
      title="Edit tiers"
      close={close}
      wide
      footer={[
        <ActionButton key="cancel" title="Cancel" onClick={close} />,
        <ActionButton
          key="save"
          title="Save tiers"
          glyph="Check"
          className="tm-primary"
          disabled={!valid}
          onClick={() => save({ tiers, destinations: dest })}
        />,
      ]}
    >
      {tiers.map((t: Tier, i: number) => {
        return (
          <div className="tm-edit-tier" key={t.id}>
            <Form.Control
              value={t.color}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => change(i, { color: e.target.value })}
              type="color"
              aria-label={'Color ' + t.name}
            />
            <Form.Control
              className="text-input"
              value={t.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => change(i, { name: e.target.value })}
              aria-label={'Tier name ' + (i + 1)}
              maxLength={120}
            />
            <ActionButton
              title={'Add above ' + t.name}
              glyph="Plus"
              compact
              onClick={() => set(addTier(tiers, i))}
            />
            <ActionButton
              title={'Move ' + t.name + ' up'}
              glyph="ChevronUp"
              disabled={!i}
              compact
              onClick={() => swap(i, i - 1)}
            />
            <ActionButton
              title={'Move ' + t.name + ' down'}
              glyph="ChevronDown"
              disabled={i === tiers.length - 1}
              compact
              onClick={() => swap(i, i + 1)}
            />
            <ActionButton
              title={'Remove ' + t.name}
              glyph="Trash"
              className="tm-danger"
              disabled={tiers.length === 1}
              compact
              onClick={() => set(tiers.filter((_: Tier, k: number) => k !== i))}
            />
          </div>
        );
      })}
      {missing.map((t: Tier) => (
        <label key={t.id}>
          {'Move ' + board.rows[t.id].length + ' cards from ' + t.name + ' to'}
          <Form.Control
            as="select"
            className="input-control"
            value={dest[t.id] || ''}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setDest({ ...dest, [t.id]: e.target.value })
            }
          >
            {[['', 'Choose a tier'], ...tiers.map((v: Tier) => [v.id, v.name])].map(([id, text]) => (
              <option key={id} value={id}>
                {text}
              </option>
            ))}
          </Form.Control>
        </label>
      ))}
      {!valid && <p role="alert">Check tier names and destinations.</p>}
    </Modal>
  );
}
