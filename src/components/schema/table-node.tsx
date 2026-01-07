"use client"

import { memo } from "react"
import { Handle, Position, NodeProps } from "@xyflow/react"
import { Table, Key, Hash, Link as LinkIcon } from "lucide-react"

interface Column {
    name: string
    type: string
    notnull: boolean
    pk: boolean
}

interface ForeignKey {
    table: string
    from: string
    to: string
}

interface TableNodeData {
    label: string
    columns: Column[]
    foreignKeys: ForeignKey[]
    rowCount: number
}

function TableNode({ data }: NodeProps<{ data: TableNodeData }>) {
    const nodeData = data as unknown as TableNodeData

    // Identify which columns are foreign keys
    const getFkTarget = (colName: string) => {
        return nodeData.foreignKeys?.find(fk => fk.from === colName)
    }

    return (
        <div className="bg-card border rounded-lg shadow-lg min-w-[240px] overflow-hidden">
            {/* Header */}
            <div className="bg-primary/10 px-3 py-2 border-b flex items-center gap-2">
                <Table className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">{nodeData.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                    {nodeData.rowCount} rows
                </span>
            </div>

            {/* Columns */}
            <div className="p-2 space-y-1">
                {nodeData.columns.map((col, idx) => {
                    const fk = getFkTarget(col.name)

                    return (
                        <div
                            key={col.name}
                            className="flex items-center gap-2 text-xs py-1 px-2 rounded hover:bg-muted/50 relative group"
                        >
                            {/* Target handle (left) - for incoming FKs */}
                            <Handle
                                type="target"
                                position={Position.Left}
                                id={`${col.name}-target`}
                                className="!w-2 !h-2 !bg-primary transition-opacity opacity-0 group-hover:opacity-100"
                                style={{ top: '50%', transform: 'translateY(-50%)' }}
                            />

                            {col.pk ? (
                                <Key className="h-3 w-3 text-yellow-500 shrink-0" />
                            ) : fk ? (
                                <LinkIcon className="h-3 w-3 text-blue-500 shrink-0" />
                            ) : (
                                <Hash className="h-3 w-3 text-muted-foreground shrink-0" />
                            )}

                            <span className={`truncate flex-1 ${col.pk ? 'font-medium' : ''}`}>
                                {col.name}
                            </span>

                            <span className="text-muted-foreground font-mono shrink-0 ml-2">
                                {col.type}
                            </span>

                            {/* Source handle (right) - for outgoing FKs (references) */}
                            {(col.pk || fk) && (
                                <Handle
                                    type="source"
                                    position={Position.Right}
                                    id={`${col.name}-source`}
                                    className={`!w-2 !h-2 transition-opacity opacity-0 group-hover:opacity-100 ${col.pk ? '!bg-yellow-500' : '!bg-blue-500'
                                        }`}
                                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                                />
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default memo(TableNode)
