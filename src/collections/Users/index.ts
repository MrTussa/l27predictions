import type { CollectionConfig } from 'payload'

import { adminOnly, adminOnlyFieldAccess, adminOrSelf, isAdmin, publicAccess } from '@/access'

import { resetPasswordEmail } from '@/utilities/email-templates'
import { ensureFirstUserIsAdmin } from './hooks/ensureFirstUserIsAdmin'
import { revalidateOnChange, revalidateOnDelete } from '@/utilities/cacheTags'

export const Users: CollectionConfig = {
  slug: 'users',
  hooks: {
    afterChange: [revalidateOnChange('season-stats', 'predictions', 'users')],
    afterDelete: [revalidateOnDelete('season-stats', 'predictions', 'users')],
  },
  access: {
    admin: ({ req: { user } }) => isAdmin(user),
    create: publicAccess,
    delete: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
  },
  admin: {
    group: 'Users',
    defaultColumns: ['nickname', 'email', 'roles', 'chartColor'],
    useAsTitle: 'nickname',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 7200 * 1000,
    tokenExpiration: 1209600,
    forgotPassword: {
      generateEmailHTML: (args) => {
        if (!args?.token || !args?.user) return ''
        return resetPasswordEmail({ token: args.token, user: args.user })
      },
      generateEmailSubject: () => 'Восстановление пароля — L27 Predictions',
    },
  },
  fields: [
    {
      name: 'nickname',
      type: 'text',
      required: true,
      unique: true,
      label: 'Никнейм',
      admin: {
        description: 'Уникальное отображаемое имя (3-20 символов)',
      },
      minLength: 3,
      maxLength: 20,
      validate: (val: string | null | undefined) => {
        if (val && !/^[a-zA-Z0-9_а-яА-ЯёЁ]+$/i.test(val)) {
          return 'Никнейм может содержать только буквы, цифры и подчеркивание'
        }
        return true
      },
    },
    {
      name: 'telegramUsername',
      type: 'text',
      label: 'Telegram Username',
      admin: {
        description: 'Например: @username (опционально)',
      },
      validate: (val: string | null | undefined) => {
        if (
          val &&
          typeof val === 'string' &&
          val.length > 0 &&
          !/^@?[a-zA-Z0-9_]{5,32}$/.test(val)
        ) {
          return 'Неверный формат Telegram username'
        }
        return true
      },
    },
    {
      name: 'chartColor',
      type: 'text',
      required: true,
      defaultValue: '#FFDF2C',
      label: 'Цвет для графиков',
      admin: {
        description: 'HEX цвет для отображения в таблице лидеров и графиках',
      },
      validate: (val: string | null | undefined) => {
        if (val && !/^#[0-9A-F]{6}$/i.test(val)) {
          return 'Неверный формат цвета. Используйте формат #RRGGBB'
        }
        return true
      },
    },
    {
      name: 'pitCoins',
      type: 'number',
      defaultValue: 0,
      label: 'Pit Coins',
      // Меняется только сервером (награды, магазин) — иначе пользователь начислил бы себе монеты
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        description: 'Виртуальная валюта для покупок в магазине',
        readOnly: true,
      },
    },
    {
      name: 'ownedCosmetics',
      type: 'text',
      hasMany: true,
      label: 'Купленные косметические предметы',
      // Mutated only via the shop endpoint (overrideAccess). Locked from the
      // generic user PATCH so a user can't grant themselves items.
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'equippedNicknameEffect',
      type: 'text',
      label: 'Активный эффект ника',
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'name',
      type: 'text',
      label: 'Полное имя (опционально)',
    },
    {
      name: 'roles',
      type: 'select',
      access: {
        create: adminOnlyFieldAccess,
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      defaultValue: ['user'],
      hasMany: true,
      hooks: {
        beforeChange: [ensureFirstUserIsAdmin],
      },
      options: [
        {
          label: 'admin',
          value: 'admin',
        },
        {
          label: 'user',
          value: 'user',
        },
      ],
    },
  ],
}
