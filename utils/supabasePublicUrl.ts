import { createClient } from "@supabase/supabase-js"

const supaBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

const supaBasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supaBaseUrl) {
    throw new Error('Url is not found')
}

if (!supaBasePublishableKey) {
    throw new Error('Publishable key is not found')
}

export const supabaseBrowser = createClient(
    supaBaseUrl!,
    supaBasePublishableKey!
)

export function supabasePublicUrl(pfp: string): string {
    const { data } = supabaseBrowser.storage
        .from('flowpilot-files')
        .getPublicUrl(pfp)


    return data.publicUrl
}