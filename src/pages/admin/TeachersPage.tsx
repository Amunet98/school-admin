import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Plus, UserCog } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCreateTeacher, useTeachers } from '@/api/academics'
import { ApiError } from '@/api/client'

export function TeachersPage() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const { data: teachers, isLoading } = useTeachers()
  const createTeacher = useCreateTeacher()
  const [open, setOpen] = useState(false)

  const schema = z.object({
    full_name: z.string().min(1, tCommon('validation.required')),
    phone: z.string().regex(/^\d{10}$/, tCommon('validation.invalidPhone')),
    password: z.string().refine((v) => v === '' || v.length >= 6, tCommon('validation.minLength', { count: 6 })),
  })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: '', phone: '', password: '' },
  })

  async function onSubmit(values: z.infer<typeof schema>) {
    try {
      await createTeacher.mutateAsync({
        full_name: values.full_name,
        phone: values.phone,
        password: values.password === '' ? undefined : values.password,
      })
      toast.success(tCommon('status.success'))
      form.reset()
      setOpen(false)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t('teachers.title')}
        action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button">
              <Plus className="size-4" />
              {t('teachers.createButton')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('teachers.dialog.title')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('teachers.dialog.fullName')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('teachers.dialog.phone')}</FormLabel>
                      <FormControl>
                        <Input {...field} type="tel" inputMode="numeric" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('teachers.dialog.password')}</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">{t('teachers.dialog.passwordHint')}</p>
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
        }
      />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : teachers && teachers.length > 0 ? (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('teachers.table.name')}</TableHead>
                <TableHead>{t('teachers.table.phone')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teachers.map((teacher) => (
                <TableRow key={teacher.id}>
                  <TableCell className="font-medium">{teacher.fullName}</TableCell>
                  <TableCell>{teacher.phone}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <EmptyState icon={UserCog} title={t('teachers.empty')} />
      )}
    </div>
  )
}
