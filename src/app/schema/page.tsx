"use client"

import { SchemaFlow } from "@/components/schema/schema-flow"

export default function SchemaPage() {
    return (
        <div className="flex flex-1 flex-col h-[calc(100vh-48px)]">
            <SchemaFlow />
        </div>
    )
}
