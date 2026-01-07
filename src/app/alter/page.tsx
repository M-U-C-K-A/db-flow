"use client"

import { useState } from "react"
import { Edit3, Table as TableIcon, Key, Hash, Plus, Trash2, Save, X, Loader2 } from "lucide-react"
import { useDatabaseContext } from "@/components/database-provider"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

const SQL_TYPES = ["INTEGER", "TEXT", "REAL", "BLOB", "NUMERIC", "BOOLEAN", "DATE", "DATETIME"]

interface EditableColumn {
    name: string
    type: string
    notnull: boolean
    pk: boolean
    isNew?: boolean
    isDeleted?: boolean
    originalName?: string
}

export default function AlterPage() {
    const { dbName, tables, executeQuery, refreshTables } = useDatabaseContext()
    const [selectedTable, setSelectedTable] = useState<string | null>(null)
    const [editedColumns, setEditedColumns] = useState<EditableColumn[]>([])
    const [hasChanges, setHasChanges] = useState(false)
    const [newTableName, setNewTableName] = useState("")
    const [showNewTableDialog, setShowNewTableDialog] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    const handleSelectTable = (tableName: string) => {
        const table = tables.find((t) => t.name === tableName)
        if (table) {
            setSelectedTable(tableName)
            setEditedColumns(
                table.columns.map((col) => ({
                    ...col,
                    originalName: col.name,
                }))
            )
            setHasChanges(false)
        }
    }

    const handleColumnChange = (index: number, field: keyof EditableColumn, value: string | boolean) => {
        setEditedColumns((cols) =>
            cols.map((col, i) => (i === index ? { ...col, [field]: value } : col))
        )
        setHasChanges(true)
    }

    const handleAddColumn = () => {
        setEditedColumns((cols) => [
            ...cols,
            {
                name: `new_column_${cols.length + 1}`,
                type: "TEXT",
                notnull: false,
                pk: false,
                isNew: true,
            },
        ])
        setHasChanges(true)
    }

    const handleDeleteColumn = (index: number) => {
        setEditedColumns((cols) =>
            cols.map((col, i) =>
                i === index ? { ...col, isDeleted: !col.isDeleted } : col
            )
        )
        setHasChanges(true)
    }

    const handleCreateTable = () => {
        if (!newTableName.trim()) return

        try {
            if (executeQuery) {
                executeQuery(`CREATE TABLE "${newTableName}" (id INTEGER PRIMARY KEY AUTOINCREMENT)`)
                refreshTables?.()
                alert(`Table "${newTableName}" créée avec succès!`)
                setShowNewTableDialog(false)
                setNewTableName("")
            }
        } catch (e) {
            alert(`Erreur: ${e instanceof Error ? e.message : String(e)}`)
        }
    }

    const handleSaveChanges = async () => {
        if (!selectedTable || !executeQuery) return

        setIsSaving(true)

        try {
            const activeColumns = editedColumns.filter((c) => !c.isDeleted)

            // Execute each migration
            // Note: SQLite has limited ALTER TABLE support
            // We will handle only supported operations cleanly

            let errorOccurred = false

            // 1. Rename columns
            for (const col of editedColumns) {
                if (!col.isNew && !col.isDeleted && col.originalName && col.name !== col.originalName) {
                    try {
                        executeQuery(`ALTER TABLE "${selectedTable}" RENAME COLUMN "${col.originalName}" TO "${col.name}"`)
                    } catch (e) {
                        console.error("Rename failed", e)
                        errorOccurred = true
                    }
                }
            }

            // 2. Add new columns
            for (const col of editedColumns) {
                if (col.isNew && !col.isDeleted) {
                    try {
                        const sql = `ALTER TABLE "${selectedTable}" ADD COLUMN "${col.name}" ${col.type}${col.notnull ? " NOT NULL DEFAULT ''" : ""}`
                        executeQuery(sql)
                    } catch (e) {
                        console.error("Add column failed", e)
                        errorOccurred = true
                    }
                }
            }

            // 3. Drop columns (requires table recreation in older SQLite, verifying if we can just skip for now or warn)
            const deletedCols = editedColumns.filter((c) => c.isDeleted && !c.isNew)
            if (deletedCols.length > 0) {
                alert("Attention: La suppression de colonnes n'est pas entièrement supportée dans cette version sans recréation complexe de table. Seuls les ajouts et renommages ont été appliqués.")
            }

            refreshTables?.()

            if (!errorOccurred) {
                // Refresh local state from updated tables context
                // Wait a tick for context to update
                setTimeout(() => {
                    handleSelectTable(selectedTable)
                    alert("Modifications appliquées!")
                }, 100)
            } else {
                alert("Certaines modifications n'ont pas pu être appliquées.")
            }

        } catch (e) {
            alert("Erreur lors de la sauvegarde")
        } finally {
            setIsSaving(false)
        }
    }

    const handleDiscardChanges = () => {
        if (selectedTable) {
            handleSelectTable(selectedTable)
        }
    }

    if (!dbName || tables.length === 0) {
        return (
            <EmptyState
                icon={Edit3}
                title="Schema Editor"
                description="Modifiez la structure de vos tables. Chargez d'abord une base de données depuis le Dashboard."
            />
        )
    }

    return (
        <div className="flex flex-1 h-[calc(100vh-48px)]">
            {/* Table list sidebar */}
            <div className="w-64 border-r bg-muted/30 flex flex-col">
                <div className="p-3 border-b flex items-center justify-between">
                    <span className="font-medium text-sm">Tables</span>
                    <Dialog open={showNewTableDialog} onOpenChange={setShowNewTableDialog}>
                        <DialogTrigger asChild>
                            <Button size="sm" variant="outline" className="h-7 gap-1">
                                <Plus className="h-3 w-3" />
                                Nouvelle
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Créer une nouvelle table</DialogTitle>
                                <DialogDescription>
                                    Entrez le nom de la nouvelle table. Elle sera créée avec une colonne id par défaut.
                                </DialogDescription>
                            </DialogHeader>
                            <Input
                                placeholder="nom_de_la_table"
                                value={newTableName}
                                onChange={(e) => setNewTableName(e.target.value)}
                            />
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setShowNewTableDialog(false)}>
                                    Annuler
                                </Button>
                                <Button onClick={handleCreateTable}>Créer</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="flex-1 overflow-auto p-2">
                    {tables.map((table) => (
                        <button
                            key={table.name}
                            onClick={() => handleSelectTable(table.name)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 transition-colors ${selectedTable === table.name
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                        >
                            <TableIcon className="h-4 w-4 shrink-0" />
                            <span className="truncate flex-1">{table.name}</span>
                            <span className="text-xs opacity-70">{table.columns.length} cols</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Editor area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {selectedTable ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-lg flex items-center gap-2">
                                    <Edit3 className="h-5 w-5" />
                                    {selectedTable}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {editedColumns.filter((c) => !c.isDeleted).length} colonnes
                                </p>
                            </div>
                            {hasChanges && (
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={handleDiscardChanges} disabled={isSaving}>
                                        <X className="h-4 w-4 mr-1" />
                                        Annuler
                                    </Button>
                                    <Button size="sm" onClick={handleSaveChanges} disabled={isSaving}>
                                        {isSaving ? (
                                            <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                        ) : (
                                            <Save className="h-4 w-4 mr-1" />
                                        )}
                                        Appliquer
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Columns editor */}
                        <div className="flex-1 overflow-auto p-4">
                            <div className="space-y-2">
                                {editedColumns.map((col, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex items-center gap-3 p-3 rounded-lg border ${col.isDeleted
                                                ? "bg-destructive/10 border-destructive/30 opacity-50"
                                                : col.isNew
                                                    ? "bg-green-500/10 border-green-500/30"
                                                    : "bg-card"
                                            }`}
                                    >
                                        {/* Key icon */}
                                        <div className="w-6">
                                            {col.pk ? (
                                                <Key className="h-4 w-4 text-yellow-500" />
                                            ) : (
                                                <Hash className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </div>

                                        {/* Column name */}
                                        <Input
                                            value={col.name}
                                            onChange={(e) => handleColumnChange(idx, "name", e.target.value)}
                                            className="flex-1 h-9"
                                            disabled={col.isDeleted}
                                        />

                                        {/* Type */}
                                        <Select
                                            value={col.type}
                                            onValueChange={(v) => handleColumnChange(idx, "type", v)}
                                            disabled={col.isDeleted}
                                        >
                                            <SelectTrigger className="w-32 h-9">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SQL_TYPES.map((type) => (
                                                    <SelectItem key={type} value={type}>
                                                        {type}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        {/* NOT NULL */}
                                        <Button
                                            variant={col.notnull ? "default" : "outline"}
                                            size="sm"
                                            className="h-9 text-xs"
                                            onClick={() => handleColumnChange(idx, "notnull", !col.notnull)}
                                            disabled={col.isDeleted || col.pk}
                                        >
                                            NOT NULL
                                        </Button>

                                        {/* Delete button */}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-9 w-9"
                                            onClick={() => handleDeleteColumn(idx)}
                                            disabled={col.pk}
                                        >
                                            {col.isDeleted ? (
                                                <Plus className="h-4 w-4" />
                                            ) : (
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            )}
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            {/* Add column button */}
                            <Button
                                variant="outline"
                                className="mt-4 w-full"
                                onClick={handleAddColumn}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Ajouter une colonne
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                            <Edit3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>Sélectionnez une table à modifier</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
