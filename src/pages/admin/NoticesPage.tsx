import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Megaphone, MessageSquareText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { useClasses, useSections } from '@/api/academics'
import { useCreateNotice, useNotices } from '@/api/notices'
import { ApiError } from '@/api/client'
import type { Notice, NoticeAudience } from '@/api/types'
import { adToBsShort } from '@/lib/bs-date'

function NewNoticeDialog() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const createNotice = useCreateNotice()
  const { data: classes } = useClasses()
  const { data: sections } = useSections()
  const [open, setOpen] = useState(false)
  const [confirmingSms, setConfirmingSms] = useState(false)

  const schema = z
    .object({
      title: z.string().min(1, tCommon('validation.required')).max(200),
      body: z.string().min(1, tCommon('validation.required')),
      audience: z.enum(['school', 'class', 'section']),
      class_id: z.string().optional(),
      section_id: z.string().optional(),
      send_sms: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (data.audience === 'class' && !data.class_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['class_id'],
          message: tCommon('validation.required'),
        })
      }
      if (data.audience === 'section' && !data.section_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['section_id'],
          message: tCommon('validation.required'),
        })
      }
    })

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      body: '',
      audience: 'school',
      class_id: undefined,
      section_id: undefined,
      send_sms: false,
    },
  })

  const audience = form.watch('audience')
  const sendSms = form.watch('send_sms')

  useEffect(() => {
    form.setValue('class_id', undefined)
    form.setValue('section_id', undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audience])

  function resetAndClose() {
    form.reset()
    setConfirmingSms(false)
    setOpen(false)
  }

  async function onSubmit(values: z.infer<typeof schema>) {
    if (values.send_sms && !confirmingSms) {
      setConfirmingSms(true)
      return
    }

    try {
      await createNotice.mutateAsync({
        title: values.title,
        body: values.body,
        audience: values.audience as NoticeAudience,
        class_id: values.audience === 'class' ? Number(values.class_id) : undefined,
        section_id: values.audience === 'section' ? Number(values.section_id) : undefined,
        send_sms: values.send_sms,
      })
      toast.success(tCommon('status.success'))
      resetAndClose()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) resetAndClose()
        else setOpen(true)
      }}
    >
      <DialogTrigger asChild>
        <Button type="button">
          <Plus className="size-4" />
          {t('notices.createButton')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('notices.dialog.title')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('notices.dialog.noticeTitle')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('notices.dialog.body')}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="audience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('notices.dialog.audience')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="school">{t('notices.audience.school')}</SelectItem>
                      <SelectItem value="class">{t('notices.audience.class')}</SelectItem>
                      <SelectItem value="section">{t('notices.audience.section')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {audience === 'class' && (
              <FormField
                control={form.control}
                name="class_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('notices.dialog.selectClass')}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t('notices.dialog.selectClass')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {classes?.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id}>
                            {cls.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {audience === 'section' && (
              <FormField
                control={form.control}
                name="section_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('notices.dialog.selectSection')}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t('notices.dialog.selectSection')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sections?.map((section) => (
                          <SelectItem key={section.id} value={section.id}>
                            {section.class?.name} — {section.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="send_sms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked === true)
                        setConfirmingSms(false)
                      }}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">{t('notices.dialog.sendSms')}</FormLabel>
                </FormItem>
              )}
            />
            {sendSms && confirmingSms && (
              <Alert variant="destructive">
                <AlertTitle>{t('notices.dialog.smsWarningTitle')}</AlertTitle>
                <AlertDescription>{t('notices.dialog.smsWarning')}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? tCommon('status.saving')
                  : sendSms && confirmingSms
                    ? t('notices.dialog.confirmSend')
                    : tCommon('actions.create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function audienceLabel(notice: Notice, t: (key: string) => string): string {
  if (notice.audience === 'school') return t('notices.audience.school')
  if (notice.audience === 'class') return notice.class?.name ?? t('notices.audience.class')
  return notice.section ? `${notice.section.class?.name} — ${notice.section.name}` : t('notices.audience.section')
}

export function NoticesPage() {
  const { t, i18n } = useTranslation('admin')
  const { data: notices, isLoading } = useNotices()
  const locale = i18n.language === 'en' ? 'en' : 'ne'

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('notices.title')} action={<NewNoticeDialog />} />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : notices && notices.length > 0 ? (
        <div className="flex flex-col gap-3">
          {notices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="text-base">{notice.title}</CardTitle>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <Badge variant="secondary">{audienceLabel(notice, t)}</Badge>
                  {notice.sendSms && (
                    <Badge variant="outline" className="gap-1">
                      <MessageSquareText className="size-3" />
                      {t('notices.smsBadge')}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <p className="text-sm whitespace-pre-wrap">{notice.body}</p>
                <p className="text-xs text-muted-foreground">
                  {adToBsShort(notice.createdAt.slice(0, 10), locale)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title={t('notices.empty')} />
      )}
    </div>
  )
}
