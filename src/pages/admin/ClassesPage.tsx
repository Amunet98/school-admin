import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { LayoutList, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { useClasses, useCreateClass, useCreateSection, useSections, useTeachers } from '@/api/academics'
import { ApiError } from '@/api/client'

const NONE_TEACHER = '__none__'

function NewClassDialog() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const createClass = useCreateClass()
  const [open, setOpen] = useState(false)

  const schema = z.object({
    name: z.string().min(1, tCommon('validation.required')),
    sort_order: z
      .string()
      .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 0), tCommon('validation.required')),
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', sort_order: '' },
  })

  async function onSubmit(values: z.infer<typeof schema>) {
    try {
      await createClass.mutateAsync({
        name: values.name,
        sort_order: values.sort_order === '' ? undefined : Number(values.sort_order),
      })
      toast.success(tCommon('status.success'))
      form.reset()
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button">
          <Plus className="size-4" />
          {t('classes.createClassButton')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('classes.dialog.newClass')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('classes.dialog.className')}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t('classes.dialog.classNamePlaceholder')} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sort_order"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('classes.dialog.sortOrder')}</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder={t('classes.dialog.sortOrderPlaceholder')} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? tCommon('status.saving') : tCommon('actions.create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function NewSectionDialog({ classId }: { classId: string }) {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const createSection = useCreateSection()
  const { data: teachers } = useTeachers()
  const [open, setOpen] = useState(false)

  const schema = z.object({
    name: z.string().min(1, tCommon('validation.required')),
    class_teacher_id: z.string(),
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', class_teacher_id: NONE_TEACHER },
  })

  async function onSubmit(values: z.infer<typeof schema>) {
    try {
      await createSection.mutateAsync({
        class_id: Number(classId),
        name: values.name,
        class_teacher_id:
          values.class_teacher_id === NONE_TEACHER ? undefined : Number(values.class_teacher_id),
      })
      toast.success(tCommon('status.success'))
      form.reset()
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <Plus className="size-3.5" />
          {t('classes.createSectionButton')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('classes.dialog.newSection')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('classes.dialog.sectionName')}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t('classes.dialog.sectionNamePlaceholder')} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="class_teacher_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('classes.dialog.selectClassTeacher')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE_TEACHER}>{t('classes.dialog.none')}</SelectItem>
                      {teachers?.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? tCommon('status.saving') : tCommon('actions.create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export function ClassesPage() {
  const { t } = useTranslation('admin')
  const { data: classes, isLoading: classesLoading } = useClasses()
  const { data: sections } = useSections()

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('classes.title')} action={<NewClassDialog />} />

      {classesLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : classes && classes.length > 0 ? (
        <div className="flex flex-col gap-3">
          {classes.map((cls) => {
            const classSections = sections?.filter((s) => s.classId === cls.id) ?? []
            return (
              <Card key={cls.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">{cls.name}</CardTitle>
                  <NewSectionDialog classId={cls.id} />
                </CardHeader>
                <CardContent>
                  {classSections.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {classSections.map((section) => (
                        <Badge key={section.id} variant="secondary" className="gap-1.5 py-1.5">
                          {section.name}
                          <span className="text-muted-foreground">
                            {section.classTeacher
                              ? `— ${section.classTeacher.fullName}`
                              : `— ${t('classes.noClassTeacher')}`}
                          </span>
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={LayoutList} title={t('classes.empty')} />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState icon={LayoutList} title={t('classes.empty')} />
      )}
    </div>
  )
}
