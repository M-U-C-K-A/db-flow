"use client"

import * as React from "react"
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { useRouter } from "next/navigation"

interface AppContextMenuProps {
    children: React.ReactNode
}

export function AppContextMenu({ children }: AppContextMenuProps) {
    const router = useRouter()

    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>
                {children}
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56">
                <ContextMenuItem onClick={() => router.push("/")}>
                    Dashboard
                    <ContextMenuShortcut>⌘D</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem onClick={() => router.push("/schema")}>
                    Schema Visualizer
                    <ContextMenuShortcut>⌘S</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem onClick={() => router.push("/data")}>
                    Data Explorer
                    <ContextMenuShortcut>⌘E</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem onClick={() => router.push("/settings")}>
                    Paramètres
                    <ContextMenuShortcut>⌘,</ContextMenuShortcut>
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    )
}
