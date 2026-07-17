import { useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAcademicYears, useSections } from '@/api/academics'
import { useCreateStudent, useUpdateStudent } from '@/api/students'
import { ApiError } from '@/api/client'
import type { Student } from '@/api/types'

const NONE = '__none__'

const guardianSchema = z.object({
  full_name: z.string().min(1),
  phone: z.string().regex(/^\d{10}$/),
  relation: z.string(),
  is_primary: z.boolean(),
})

function buildSchema(tCommon: (key: string, opts?: Record<string, unknown>) => string) {
  return z.object({
    full_name: z.string().min(1, tCommon('validation.required')),
    dob: z.string(),
    gender: z.string(),
    guardians: z.array(guardianSchema),
    academic_year_id: z.string(),
    section_id: z.string(),
    roll_no: z.string(),
  })
}

type FormValues = z.infer<ReturnType<typeof buildSchema>>

interface StudentFormDialogProps {
  mode: 'create' | 'edit'
  student?: Student
  trigger: React.ReactNode
}

export function StudentFormDialog({ mode, student, trigger }: StudentFormDialogProps) {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const { data: academicYears } = useAcademicYears()
  const { data: sections } = useSections()
  const createStudent = useCreateStudent()
  const updateStudent = useUpdateStudent()

  const schema = buildSchema(tCommon)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: student?.fullName ?? '',
      dob: student?.dob ? student.dob.slice(0, 10) : '',
      gender: student?.gender ?? '',
      guardians: [],
      academic_year_id: '',
      section_id: '',
      roll_no: '',
    },
  })

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'guardians' })

  useEffect(() => {
    if (open) {
      form.reset({
        full_name: student?.fullName ?? '',
        dob: student?.dob ? student.dob.slice(0, 10) : '',
        gender: student?.gender ?? '',
        guardians: [],
        academic_year_id: '',
        section_id: '',
        roll_no: '',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function onSubmit(values: FormValues) {
    try {
      if (mode === 'edit' && student) {
        await updateStudent.mutateAsync({
          id: student.id,
          input: {
            full_name: values.full_name,
            dob: values.dob === '' ? undefined : values.dob,
            gender: values.gender === '' ? undefined : values.gender,
          },
        })
      } else {
        await createStudent.mutateAsync({
          full_name: values.full_name,
          dob: values.dob === '' ? undefined : values.dob,
          gender: values.gender === '' ? undefined : values.gender,
          guardians: values.guardians.length
            ? values.guardians.map((g) => ({
                full_name: g.full_name,
                phone: g.phone,
                relation: g.relation === '' ? undefined : g.relation,
                is_primary: g.is_primary,
              }))
            : undefined,
          enrollment:
            values.academic_year_id !== '' && values.section_id !== ''
              ? {
                  academic_year_id: Number(values.academic_year_id),
                  section_id: Number(values.section_id),
                  roll_no: values.roll_no === '' ? undefined : Number(values.roll_no),
                }
              : undefined,
        })
      }
      toast.success(tCommon('status.success'))
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? t('students.dialog.editTitle') : t('students.dialog.createTitle')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('students.dialog.fullName')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('students.dialog.dob')}</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('students.dialog.gender')}</FormLabel>
                    <Select value={field.value === '' ? NONE : field.value} onValueChange={(v) => field.onChange(v === NONE ? '' : v)}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NONE}>—</SelectItem>
                        <SelectItem value="male">{tCommon('labels.male')}</SelectItem>
                        <SelectItem value="female">{tCommon('labels.female')}</SelectItem>
                        <SelectItem value="other">{tCommon('labels.other')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {mode === 'create' ? (
              <>
                <Separator />
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">{t('students.dialog.enrollmentSection')}</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <FormField
                    control={form.control}
                    name="academic_year_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('students.dialog.academicYear')}</FormLabel>
                        <Select value={field.value === '' ? NONE : field.value} onValueChange={(v) => field.onChange(v === NONE ? '' : v)}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={NONE}>—</SelectItem>
                            {academicYears?.map((y) => (
                              <SelectItem key={y.id} value={y.id}>
                                {y.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="section_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('students.dialog.section')}</FormLabel>
                        <Select value={field.value === '' ? NONE : field.value} onValueChange={(v) => field.onChange(v === NONE ? '' : v)}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={NONE}>—</SelectItem>
                            {sections?.map((s) => (
                              <SelectItem key={s.id} value={s.id}>
                                {s.class?.name} — {s.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="roll_no"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('students.dialog.rollNo')}</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <Separator />
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">{t('students.dialog.guardiansSection')}</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({ full_name: '', phone: '', relation: '', is_primary: fields.length === 0 })
                    }
                  >
                    <Plus className="size-3.5" />
                    {t('students.dialog.addGuardian')}
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex flex-col gap-3 rounded-md border p-3">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name={`guardians.${index}.full_name`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>{t('students.dialog.guardianName')}</FormLabel>
                            <FormControl>
                              <Input {...f} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`guardians.${index}.phone`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>{t('students.dialog.guardianPhone')}</FormLabel>
                            <FormControl>
                              <Input {...f} type="tel" inputMode="numeric" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex items-end gap-3">
                      <FormField
                        control={form.control}
                        name={`guardians.${index}.relation`}
                        render={({ field: f }) => (
                          <FormItem className="flex-1">
                            <FormLabel>{t('students.dialog.guardianRelation')}</FormLabel>
                            <FormControl>
                              <Input {...f} placeholder={t('students.dialog.guardianRelationPlaceholder')} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`guardians.${index}.is_primary`}
                        render={({ field: f }) => (
                          <FormItem className="flex flex-row items-center gap-2 pb-2">
                            <FormControl>
                              <Checkbox checked={f.value} onCheckedChange={(v) => f.onChange(!!v)} />
                            </FormControl>
                            <FormLabel className="!mt-0 whitespace-nowrap">
                              {t('students.dialog.primaryGuardian')}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </>
            ) : null}

            <DialogFooter>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? tCommon('status.saving') : tCommon('actions.save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
