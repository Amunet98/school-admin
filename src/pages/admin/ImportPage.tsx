import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Download, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAcademicYears } from '@/api/academics'
import { useImportStudents } from '@/api/students'
import { ApiError } from '@/api/client'
import type { ImportResult } from '@/api/types'

const CSV_TEMPLATE_COLUMNS = [
  'full_name',
  'dob',
  'gender',
  'class_name',
  'section_name',
  'roll_no',
  'guardian_full_name',
  'guardian_phone',
  'guardian_relation',
]

function downloadTemplate() {
  const csv = CSV_TEMPLATE_COLUMNS.join(',') + '\n'
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'students-import-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

const NONE = '__none__'

export function ImportPage() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const { data: academicYears } = useAcademicYears()
  const importStudents = useImportStudents()
  const [academicYearId, setAcademicYearId] = useState(NONE)
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function pickFile(f: File | undefined) {
    if (f && f.name.toLowerCase().endsWith('.csv')) {
      setFile(f)
      setResult(null)
    }
  }

  async function handleImport() {
    if (!file || academicYearId === NONE) return
    try {
      const res = await importStudents.mutateAsync({ file, academicYearId })
      setResult(res)
      toast.success(tCommon('status.success'))
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">{t('import.title')}</h1>
      <p className="text-sm text-muted-foreground">{t('import.description')}</p>

      <div className="flex flex-col gap-3 sm:max-w-md">
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t('import.academicYear')}</label>
          <Select value={academicYearId} onValueChange={setAcademicYearId}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>—</SelectItem>
              {academicYears?.map((y) => (
                <SelectItem key={y.id} value={y.id}>
                  {y.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragActive(false)
            pickFile(e.dataTransfer.files[0])
          }}
          className={`flex flex-col items-center gap-2 rounded-md border-2 border-dashed p-8 text-center text-sm transition-colors ${
            dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
          }`}
        >
          <Upload className="size-6 text-muted-foreground" />
          <span>{t('import.dropzone')}</span>
          {file ? <span className="font-medium text-foreground">{t('import.chosenFile', { name: file.name })}</span> : null}
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={downloadTemplate}>
            <Download className="size-4" />
            {t('import.downloadTemplate')}
          </Button>
          <Button
            type="button"
            onClick={() => void handleImport()}
            disabled={!file || academicYearId === NONE || importStudents.isPending}
          >
            {importStudents.isPending ? t('import.importing') : t('import.importButton')}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('import.columnsHint')}</p>
      </div>

      {result ? (
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">{t('import.resultsTitle')}</h2>
          <p className="text-sm">{t('import.created', { count: result.created })}</p>
          {result.errors.length > 0 ? (
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('import.row')}</TableHead>
                    <TableHead>{t('import.error')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.errors.map((e, i) => (
                    <TableRow key={i}>
                      <TableCell>{e.row}</TableCell>
                      <TableCell className="text-destructive">{e.error}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t('import.noErrors')}</p>
          )}
        </div>
      ) : null}
    </div>
  )
}
