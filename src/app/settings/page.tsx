"use client"

import { Moon, Sun, Monitor, Palette, Command } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useEffect, useState } from "react"

const accentColors = [
    { name: "Orange", value: "orange", bg: "bg-orange-500" },
    { name: "Bleu", value: "blue", bg: "bg-blue-500" },
    { name: "Vert", value: "green", bg: "bg-emerald-500" },
    { name: "Violet", value: "purple", bg: "bg-violet-500" },
    { name: "Rose", value: "pink", bg: "bg-pink-500" },
]

export default function Settings() {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return null
    }

    return (
        <div className="flex flex-1 items-center justify-center p-8">
            <div className="w-full max-w-screen-xl space-y-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Paramètres</h1>
                    <p className="text-muted-foreground">
                        Personnalisez votre expérience DB-Flow Studio
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Theme Section */}
                    <div className="rounded-lg border p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Palette className="h-5 w-5" />
                            Apparence
                        </h2>

                        <div className="space-y-6">
                            <div>
                                <label className="text-sm font-medium mb-3 block">Thème</label>
                                <div className="flex gap-2 justify-center">
                                    <Button
                                        variant={theme === "light" ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setTheme("light")}
                                        className="gap-2"
                                    >
                                        <Sun className="h-4 w-4" />
                                        Clair
                                    </Button>
                                    <Button
                                        variant={theme === "dark" ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setTheme("dark")}
                                        className="gap-2"
                                    >
                                        <Moon className="h-4 w-4" />
                                        Sombre
                                    </Button>
                                    <Button
                                        variant={theme === "system" ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setTheme("system")}
                                        className="gap-2"
                                    >
                                        <Monitor className="h-4 w-4" />
                                        Système
                                    </Button>
                                </div>
                            </div>

                            <Separator />

                            <div>
                                <label className="text-sm font-medium mb-3 block">Couleur d&apos;accent</label>
                                <div className="flex gap-3 justify-center">
                                    {accentColors.map((color) => (
                                        <button
                                            key={color.value}
                                            className={`h-8 w-8 rounded-full border-2 transition-all hover:scale-110 ${color.bg} ${color.value === "orange" ? "border-foreground ring-2 ring-offset-2 ring-offset-background ring-primary" : "border-transparent"
                                                }`}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground mt-3 text-center">
                                    La modification des couleurs d&apos;accent sera disponible prochainement
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Shortcuts Section */}
                    <div className="rounded-lg border p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Command className="h-5 w-5" />
                            Raccourcis
                        </h2>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <label className="text-sm font-medium">Barre de commande (CMD+K)</label>
                                    <p className="text-xs text-muted-foreground">
                                        Activer la palette de recherche globale
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>

                            <Separator />

                            <div className="flex items-center justify-between">
                                <div>
                                    <label className="text-sm font-medium">Menu contextuel personnalisé</label>
                                    <p className="text-xs text-muted-foreground">
                                        Remplacer le menu clic droit natif
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                        </div>
                    </div>

                    {/* About Section */}
                    <div className="rounded-lg border p-6">
                        <h2 className="text-lg font-semibold mb-4">À propos</h2>
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <span className="text-2xl">🗃️</span>
                            </div>
                            <div>
                                <p className="font-semibold">DB-Flow Studio</p>
                                <p className="text-sm text-muted-foreground">Version 1.0.0</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
