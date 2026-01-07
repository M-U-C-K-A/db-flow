import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
    icon: LucideIcon
    title: string
    description: string
    className?: string
}

export function EmptyState({ icon: Icon, title, description, className }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-1 items-center justify-center p-8", className)}>
            <div className="flex flex-col items-center text-center max-w-md">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <Icon className="h-10 w-10 text-muted-foreground" />
                </div>
                <h2 className="mb-2 text-xl font-semibold">{title}</h2>
                <p className="text-muted-foreground">{description}</p>
            </div>
        </div>
    )
}
