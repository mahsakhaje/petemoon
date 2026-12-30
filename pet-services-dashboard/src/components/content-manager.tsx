'use client';

import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';

export interface Field {
  key: string;
  label: string;
  type?: 'textarea' | 'list' | 'checkbox' | 'select' | 'number' | 'date';
  required?: boolean;
  options?: { value: string; label: string }[];
}

type Row = Record<string, any> & { id: string };

interface Props {
  title: string;
  listPath: string;
  savePath: string;
  /** Base path for editing a row; defaults to savePath. */
  updatePath?: string;
  fields: Field[];
  titleKey: string;
  canDelete?: boolean;
  /** Picks the rows out of the response; defaults to its `data` array. */
  select?: (body: any) => Row[];
}

export function ContentManager({ title, listPath, savePath, updatePath = savePath, fields, titleKey, canDelete = true, select = (body) => body.data }: Props) {
  const client = useQueryClient();
  const { data, isError } = useQuery({
    // A separate key, because other screens cache the whole response under the same path.
    queryKey: [listPath, 'rows'],
    queryFn: async () => select((await api.get(listPath)).data),
  });
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const done = () => {
    setEditing(null);
    client.invalidateQueries({ queryKey: [listPath] });
  };
  const save = useMutation({
    mutationFn: (values: Record<string, any>) => {
      const body = Object.fromEntries(
        fields.map((f) => {
          const value = values[f.key];
          if (f.type === 'list') {
            return [f.key, String(value ?? '').split('\n').map((v) => v.trim()).filter(Boolean)];
          }
          if (f.type === 'checkbox') return [f.key, value ?? true];
          if (f.type === 'number') return [f.key, value === '' || value === undefined || value === null ? null : Number(value)];
          return [f.key, value ?? ''];
        })
      );
      return values.id ? api.patch(`${updatePath}/${values.id}`, body) : api.post(savePath, body);
    },
    onSuccess: done,
  });
  const remove = useMutation({ mutationFn: (id: string) => api.delete(`${savePath}/${id}`), onSuccess: done });

  const edit = (row: Row) =>
    setEditing({
      ...row,
      ...Object.fromEntries(fields.filter((f) => f.type === 'list').map((f) => [f.key, (row[f.key] ?? []).join('\n')])),
    });
  const set = (key: string, value: unknown) => setEditing((v) => ({ ...v, [key]: value }));
  const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700';

  function submit(event: FormEvent) {
    event.preventDefault();
    if (editing) save.mutate(editing);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{title}</h1>
        {!editing && <Button onClick={() => { save.reset(); setEditing({}); }}>افزودن</Button>}
      </div>

      {editing ? (
        <form onSubmit={submit} className="space-y-3">
          {fields.map((f) => (
            <label key={f.key} className="block space-y-1 text-sm">
              <span>{f.label}</span>
              {f.type === 'checkbox' ? (
                <input type="checkbox" className="mr-2" checked={editing[f.key] ?? true} onChange={(e) => set(f.key, e.target.checked)} />
              ) : f.type === 'select' ? (
                <select className={input} required={f.required} value={editing[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">انتخاب کنید</option>
                  {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === 'textarea' || f.type === 'list' ? (
                <textarea className={input} rows={f.type === 'list' ? 3 : 6} required={f.required} value={editing[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              ) : (
                <input className={input} type={f.type === 'number' || f.type === 'date' ? f.type : 'text'} step="any" required={f.required} value={editing[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              )}
              {f.type === 'date' && editing[f.key] && (
                <span className="block text-neutral-500">{new Date(`${editing[f.key]}T12:00:00Z`).toLocaleDateString('fa-IR', { dateStyle: 'long' })}</span>
              )}
            </label>
          ))}
          {save.isError && <p className="text-sm text-danger">ذخیره نشد. فیلدها را بررسی کنید (آدرس تصویر باید کامل و قیمت تخفیفی کمتر از قیمت اصلی باشد).</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>ذخیره</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>انصراف</Button>
          </div>
        </form>
      ) : (
        <>
          {isError && <p className="text-danger">دریافت اطلاعات انجام نشد.</p>}
          {remove.isError && <p className="text-danger">حذف انجام نشد.</p>}
          {data?.length === 0 && <p className="text-sm text-neutral-500">هنوز موردی ثبت نشده است.</p>}
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {data?.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 py-3">
                <span>
                  {row[titleKey]}
                  {row.price !== undefined && <span className="mr-2 text-xs text-neutral-500">{Number(row.price).toLocaleString('fa-IR')} تومان</span>}
                  {row.discountPrice && <span className="mr-2 text-xs text-success">با تخفیف {Number(row.discountPrice).toLocaleString('fa-IR')}{row.discountUntil && ` تا ${new Date(`${row.discountUntil}T12:00:00Z`).toLocaleDateString('fa-IR')}`}</span>}
                  {row.isPublished === false && <span className="mr-2 text-xs text-neutral-500">(پیش‌نویس)</span>}
                  {row.isActive === false && <span className="mr-2 text-xs text-neutral-500">(غیرفعال)</span>}
                  {typeof row.views === 'number' && <span className="mr-2 text-xs text-neutral-500">{row.views.toLocaleString('fa-IR')} بازدید</span>}
                  {row.provider && <span className="mr-2 text-xs text-neutral-500">{row.provider.name}</span>}
                </span>
                <span className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => { save.reset(); edit(row); }}>ویرایش</Button>
                  {canDelete && <Button size="sm" variant="ghost" onClick={() => window.confirm(`«${row[titleKey]}» حذف شود؟`) && remove.mutate(row.id)}>حذف</Button>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
