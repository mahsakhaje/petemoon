'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ContentManager } from '@/components/content-manager';
import { Button } from '@/components/ui/button';

type Values = Record<string, any>;

// [key, label, kind]
const fields: [string, string, 'text' | 'number' | 'textarea' | 'list' | 'checkbox'][] = [
  ['name', 'نام', 'text'],
  ['description', 'توضیح', 'textarea'],
  ['address', 'نشانی', 'text'],
  ['contactPhone', 'تلفن تماس (در اپ نمایش داده می‌شود)', 'text'],
  ['hours', 'متن ساعت کار', 'text'],
  ['is24h', 'شبانه‌روزی', 'checkbox'],
  ['opensAt', 'ساعت باز شدن (۰ تا ۲۴)', 'number'],
  ['closesAt', 'ساعت بسته شدن (۰ تا ۲۴)', 'number'],
  ['lat', 'عرض جغرافیایی', 'number'],
  ['lng', 'طول جغرافیایی', 'number'],
  ['features', 'امکانات (هر مورد در یک خط)', 'list'],
  ['imageUrl', 'آدرس تصویر', 'text'],
  ['specialty', 'تخصص (مربی)', 'text'],
  ['experienceYears', 'سال تجربه (مربی)', 'number'],
  ['studentCount', 'تعداد شاگرد (مربی)', 'number'],
];

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/providers/${id}`;
  const client = useQueryClient();
  const { data, isError } = useQuery({ queryKey: [path, 'profile'], queryFn: async () => (await api.get<Values>(path)).data });
  const [values, setValues] = useState<Values | null>(null);

  useEffect(() => {
    if (data && !values) setValues({ ...data, features: (data.features ?? []).join('\n') });
  }, [data, values]);

  const save = useMutation({
    mutationFn: (v: Values) =>
      api.patch(
        path,
        Object.fromEntries(
          fields.map(([key, , kind]) => {
            const value = v[key];
            if (kind === 'list') return [key, String(value ?? '').split('\n').map((x) => x.trim()).filter(Boolean)];
            if (kind === 'checkbox') return [key, !!value];
            if (kind === 'number') return [key, value === '' || value === null || value === undefined ? null : Number(value)];
            return [key, value ?? ''];
          })
        )
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: [path, 'profile'] }),
  });

  if (isError) return <p className="text-danger">دریافت اطلاعات انجام نشد.</p>;
  if (!values) return <p>در حال بارگذاری…</p>;

  const input = 'w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700';
  const set = (key: string, value: unknown) => setValues({ ...values, [key]: value });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/providers" className="text-sm text-accent-600">→ همه‌ی ارائه‌دهندگان</Link>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(values); }} className="space-y-3">
        <h1 className="text-xl font-bold">{data?.name}</h1>
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map(([key, label, kind]) => (
            <label key={key} className={`block space-y-1 text-sm ${kind === 'textarea' || kind === 'list' ? 'md:col-span-2' : ''}`}>
              <span>{label}</span>
              {kind === 'checkbox' ? (
                <input type="checkbox" className="mr-2" checked={!!values[key]} onChange={(e) => set(key, e.target.checked)} />
              ) : kind === 'textarea' || kind === 'list' ? (
                <textarea className={input} rows={3} value={values[key] ?? ''} onChange={(e) => set(key, e.target.value)} />
              ) : (
                <input className={input} type={kind === 'number' ? 'number' : 'text'} step="any" value={values[key] ?? ''} onChange={(e) => set(key, e.target.value)} />
              )}
            </label>
          ))}
        </div>
        <Button type="submit" disabled={save.isPending}>ذخیره</Button>
        {save.isSuccess && <p className="text-sm text-success">ذخیره شد.</p>}
        {save.isError && <p className="text-sm text-danger">ذخیره نشد. فیلدها را بررسی کنید.</p>}
      </form>

      <ContentManager title="خدمات، دوره‌ها و تعرفه‌ها" listPath={path} savePath={`${path}/services`} updatePath="/admin/services" titleKey="name" canDelete={false}
        select={(body) => body.services}
        fields={[
          { key: 'name', label: 'نام', required: true },
          { key: 'description', label: 'توضیح' },
          { key: 'price', label: 'قیمت (تومان)', type: 'number', required: true },
          { key: 'sessions', label: 'تعداد جلسه (دوره‌ی مربی)', type: 'number' },
          { key: 'isActive', label: 'فعال', type: 'checkbox' },
        ]}
      />
    </div>
  );
}
