import { useContext, useState } from 'react'
import { CheckCircle, CopySimple, PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { OrganizationLogoImage } from '../../organization-logo/OrganizationLogoImage'
import { useOrganizationLogo } from '../../organization-logo/logoStore'
import { BACK_BUTTONS, DATA_COLOR_DEFAULTS, DATA_PALETTES, DEFAULT_THEME, PREVIEW_COLORS, THEMES, THEME_BACKGROUNDS, THEME_COLORS, type Theme } from '../data/theme'
import { formatDateTime } from '../data/time'
import { ConfirmDialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, NameCell, SortSelect } from '../ui/DataTable'
import { Upload } from '../ui/Upload'
import { Button, Chip, ColorField, RadioGroup, TextField } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useCollection, useDemoState, useDraft } from '../ui/demoState'
import { Card, Column, Overline, Page, Row, SaveButton, SubField } from '../ui/layout'
import { GoToPageContext } from '../ui/navigation'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

export function ThemesPage() {
  const themes = useCollection<Theme>('themes', THEMES)
  const [active, setActive] = useDemoState('themes:active', DEFAULT_THEME.id)
  const [editing, setEditing] = useState<Theme | null>(null)
  const [removing, setRemoving] = useState<Theme | null>(null)
  const list = useList(themes.rows, {
    text: (row) => `${row.name} ${row.description}`,
    name: (row) => row.name,
    updated: (row) => row.updated,
    filters: [
      { label: 'Kind', of: (row) => (row.builtIn ? 'System' : 'Custom') },
      { label: 'Status', of: (row) => (row.id === active ? 'Active' : 'Inactive') },
    ],
    orders: { Name: (row) => row.name, 'Last updated': (row) => row.updated },
  })
  const copy = (theme: Theme, name: string) => setEditing({ ...theme, id: newId('theme'), name, description: 'Custom theme', builtIn: false })
  return (
    <Page
      title="System Themes"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search themes...' }}
      actions={
        <Button icon={<Plus size={20} aria-hidden />} onClick={() => copy(DEFAULT_THEME, '')}>
          Create Theme
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Themes"
        list={list}
        minWidth={860}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        columns={[
          {
            header: 'Name',
            order: (row) => row.name,
            cell: (row) => (
              <NameCell
                name={
                  <span className={controls.inline}>
                    {row.name}
                    <Chip>{row.builtIn ? 'System' : 'Custom'}</Chip>
                  </span>
                }
                detail={row.description}
              />
            ),
          },
          {
            header: 'Preview',
            width: '190px',
            cell: (row) => (
              <span className={styles.themePreview} aria-hidden>
                {PREVIEW_COLORS.map((key) => (
                  <i key={key} style={{ background: row.colors[key] }} />
                ))}
              </span>
            ),
          },
          { header: 'Status', width: '160px', cell: (row) => <Chip>{row.id === active ? 'Active' : 'Inactive'}</Chip> },
          { header: 'Last updated', width: '200px', order: (row) => row.updated, cell: (row) => formatDateTime(row.updated) },
        ]}
        actions={(row) => [
          {
            label: 'Apply',
            icon: <CheckCircle size={20} aria-hidden />,
            disabled: row.id === active,
            run: () => {
              setActive(row.id)
              toast('System theme has been updated')
            },
          },
          { label: 'Duplicate', icon: <CopySimple size={20} aria-hidden />, run: () => copy(row, `${row.name} copy`) },
          ...(row.builtIn
            ? []
            : [
                { label: 'Edit', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
                { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
              ]),
        ]}
      />
      {editing ? (
        <ThemeDialog
          theme={editing}
          isNew={!themes.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            themes.setRows((prev) => (prev.some((row) => row.id === next.id) ? prev.map((row) => (row.id === next.id ? next : row)) : [...prev, next]))
            setEditing(null)
            toast(`${next.name} saved`)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog
          title="Delete theme"
          action="Delete"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            themes.remove(removing.id)
            if (active === removing.id) setActive(DEFAULT_THEME.id)
          }}
        >
          {removing.id === active ? `${removing.name} is in use. Everyone goes back to the Default theme. ` : ''}This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const HEX = /^#[0-9a-f]{6}$/i

function ThemeDialog({ theme, isNew, onClose, onSave }: { theme: Theme; isNew: boolean; onClose: () => void; onSave: (theme: Theme) => void }) {
  const [value, setValue] = useState(theme)
  const goToPage = useContext(GoToPageContext)
  const logo = useOrganizationLogo()
  const set = (patch: Partial<Theme>) => setValue({ ...value, ...patch })
  const media = value.background === 'Image' ? { accept: 'image/png,image/jpeg,image/webp', hint: 'PNG, JPEG or WebP' } : value.background === 'Video' ? { accept: 'video/mp4,video/webm', hint: 'MP4 or WebM' } : null
  return (
    <FormDialog
      title={isNew ? 'Create theme' : 'Edit theme'}
      width={960}
      action="Save"
      ready={value.name.trim() !== '' && (!media || value.backgroundFile !== '') && Object.values(value.colors).every((color) => HEX.test(color)) && (isNew || JSON.stringify(value) !== JSON.stringify(theme))}
      onClose={onClose}
      onSubmit={() => onSave({ ...value, name: value.name.trim() })}
    >
      <SubField label="Name" required>
        <TextField aria-label="Name" placeholder="Theme name" maxLength={100} value={value.name} onChange={(name) => set({ name })} />
      </SubField>
      <SubField label="Background">
        <RadioGroup inline label="Background" options={THEME_BACKGROUNDS} value={value.background} onChange={(background) => set({ background, backgroundFile: '' })} />
        {value.background === 'Solid color' ? <ColorField label="Background color" value={value.backgroundColor} onChange={(backgroundColor) => set({ backgroundColor })} /> : null}
        {media ? <Upload title={value.backgroundFile || `Background ${value.background.toLowerCase()}`} hint={media.hint} accept={media.accept} onFiles={([file]) => set({ backgroundFile: file.name })} /> : null}
      </SubField>
      <SubField label="Back Button" help="Where the back control appears when viewing slides and dashboards.">
        <RadioGroup inline label="Back Button" options={BACK_BUTTONS} value={value.backButton} onChange={(backButton) => set({ backButton })} />
      </SubField>
      <SubField label="Logo (Nav Bar)" help="Every theme shows the organization logo. Upload, crop and place it under Organization, General.">
        <div className={styles.split}>
          {logo ? <OrganizationLogoImage logo={logo} height={30} /> : null}
          <Button
            onClick={() => {
              onClose()
              goToPage('general')
            }}
          >
            {logo ? 'Edit organization logo' : 'Add organization logo'}
          </Button>
        </div>
      </SubField>
      <div className={styles.ruled}>
        <div>
          <Overline>Palette colors</Overline>
          <p className={styles.tileBody}>These 24 base colors drive all surfaces, gradients, and accents across the app.</p>
        </div>
        <div className={styles.paletteGrid}>
          {THEME_COLORS.map((color) => (
            <div key={color.key} className={styles.paletteCard}>
              <SubField label={color.key} help={color.help}>
                <ColorField label={color.key} value={value.colors[color.key]} onChange={(next) => set({ colors: { ...value.colors, [color.key]: next } })} />
              </SubField>
            </div>
          ))}
        </div>
      </div>
    </FormDialog>
  )
}

/* Chart colours */
export function DataColorsPage() {
  const form = useDraft('data-colors', DATA_COLOR_DEFAULTS)
  return (
    <Page
      title="Data Colors"
      actions={
        <SaveButton
          dirty={form.dirty}
          onSave={() => {
            form.save()
            toast('Data colors saved')
          }}
        />
      }
    >
      <Column>
        <Card title="Chart Palettes" description="The colors new charts and maps start with. Assets that already exist keep theirs.">
          {DATA_PALETTES.map((group) => (
            <Row key={group.key} label={group.label} help={group.help}>
              <div className={styles.palettes} role="radiogroup" aria-label={group.label}>
                {group.options.map((palette) => (
                  <label key={palette.value} className={styles.palette}>
                    <input type="radio" name={group.key} checked={form.value[group.key] === palette.value} onChange={() => form.set({ [group.key]: palette.value })} />
                    <span className={styles.paletteName}>
                      {palette.label}
                      <small>{palette.detail}</small>
                    </span>
                    <span className={styles.paletteStrip} aria-hidden>
                      {palette.tokens.map((token) => (
                        <i key={token} style={{ background: `var(${token})` }} />
                      ))}
                    </span>
                  </label>
                ))}
              </div>
            </Row>
          ))}
        </Card>
      </Column>
    </Page>
  )
}
