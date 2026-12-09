import type { Ref } from 'vue'

export function useMediaUpload(emailId: Ref<number | null>, blockPath: Ref<string>) {
  const config = useRuntimeConfig()
  const { upload } = useApi()

  const uploading = ref(false)
  const uploadError = ref('')
  const uploaded = ref<{ path: string, url: string } | null>(null)

  // The upload answers with the address the backend serves; a saved block only has its path.
  const previewUrl = computed(() => {
    const path = blockPath.value
    if (!path) return ''
    if (uploaded.value?.path === path) return uploaded.value.url
    const base = (config.public.mediaBaseUrl as string).replace(/\/$/, '')
    return base ? `${base}/${path}` : ''
  })

  async function handleFile(event: Event, onUploaded: (path: string) => void): Promise<void> {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return

    uploading.value = true
    uploadError.value = ''

    const formData = new FormData()
    formData.append('file', file)
    if (emailId.value !== null) {
      formData.append('emailId', String(emailId.value))
    }

    try {
      const response = await upload<{ path: string, url: string }>('/admin/media', formData)
      uploaded.value = response
      onUploaded(response.path)
    }
    catch (error) {
      uploadError.value = error instanceof Error ? error.message : 'Upload failed.'
    }
    finally {
      uploading.value = false
      input.value = ''
    }
  }

  return { uploading, uploadError, previewUrl, handleFile }
}
