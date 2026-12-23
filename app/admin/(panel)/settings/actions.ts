'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { saveSettings, SETTING_KEYS, type SettingKey } from '@/lib/data/content';

export async function saveSettingsAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const values = Object.fromEntries(
    SETTING_KEYS.map((key: SettingKey) => [key, String(formData.get(key) ?? '').trim().slice(0, 200)])
  ) as Record<SettingKey, string>;

  await saveSettings(values);
  redirect('/admin/settings?saved=1');
}
