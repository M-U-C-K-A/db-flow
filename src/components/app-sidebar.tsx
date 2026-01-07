"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Database,
    GitGraph,
    Table,
    Edit3,
    Globe,
    Terminal,
    Settings,
    User,
    ChevronUp,
} from "lucide-react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useDatabaseContext } from "@/components/database-provider"

const mainNavItems = [
    { title: "Dashboard", url: "/", icon: Database },
    { title: "Schema Visualizer", url: "/schema", icon: GitGraph },
    { title: "Data Explorer", url: "/data", icon: Table },
    { title: "Schema Editor", url: "/alter", icon: Edit3 },
]

const comingSoonItems = [
    { title: "Remote DB", url: "#", icon: Globe, badge: "Bientôt" },
    { title: "SQL Console", url: "#", icon: Terminal, badge: "Bientôt" },
]

export function AppSidebar() {
    const pathname = usePathname()
    const { dbName, tables } = useDatabaseContext()

    return (
        <Sidebar>
            <SidebarHeader className="border-b border-sidebar-border">
                <div className="flex items-center gap-2 px-2 py-1">
                    <Database className={`h-5 w-5 ${dbName ? 'text-green-500' : 'text-primary'}`} />
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Base de données</span>
                        <span className="font-medium text-sm truncate max-w-[150px]">
                            {dbName || "Aucune DB"}
                        </span>
                        {dbName && tables.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                                {tables.length} table{tables.length > 1 ? 's' : ''}
                            </span>
                        )}
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {mainNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                                        <Link href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarSeparator />

                <SidebarGroup>
                    <SidebarGroupLabel>À venir</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {comingSoonItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton tooltip={item.title} className="opacity-60 cursor-not-allowed">
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </SidebarMenuButton>
                                    <SidebarMenuBadge className="bg-primary/10 text-primary text-[10px]">
                                        {item.badge}
                                    </SidebarMenuBadge>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarSeparator />

                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={pathname === "/settings"} tooltip="Settings">
                                    <Link href="/settings">
                                        <Settings />
                                        <span>Settings</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback className="bg-primary text-primary-foreground">
                                            <User className="h-4 w-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">Utilisateur</span>
                                        <span className="truncate text-xs text-muted-foreground">DB-Flow Studio</span>
                                    </div>
                                    <ChevronUp className="ml-auto size-4" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 rounded-lg" side="top" align="end" sideOffset={4}>
                                <DropdownMenuItem asChild>
                                    <Link href="/settings">
                                        <Settings className="mr-2" />
                                        Paramètres
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
