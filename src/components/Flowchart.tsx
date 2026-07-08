import React, { useCallback, useMemo } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    Node,
    Edge,
    useNodesState,
    useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { WebsiteData } from '@/types/index';
import { generateNodeId } from '@/utils/index';

interface FlowchartProps {
    websiteData: WebsiteData;
}

export const Flowchart: React.FC<FlowchartProps> = ({ websiteData }) => {
    const { nodes, edges } = useMemo(() => {
        return generateFlowData(websiteData);
    }, [websiteData]);

    const [flowNodes, setNodes, onNodesChange] = useNodesState(nodes);
    const [flowEdges, setEdges, onEdgesChange] = useEdgesState(edges);

    return (
        <div className="w-full h-full">
            <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
            >
                <Background color="#18181B" gap={16} />
                <Controls />
                <MiniMap
                    nodeColor="#2563EB"
                    maskColor="rgba(0, 0, 0, 0.5)"
                    backgroundColor="rgba(9, 9, 11, 0.8)"
                />
            </ReactFlow>
        </div>
    );
};

function generateFlowData(
    websiteData: WebsiteData
): { nodes: Node[]; edges: Edge[] } {
    const sourceNode: Node = {
        id: 'home',
        data: { label: 'Home' },
        position: { x: 0, y: 0 },
        style: {
            background: '#2563EB',
            color: '#fff',
            border: '2px solid #1e40af',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: 'bold',
        },
    };

    const nodes: Node[] = [sourceNode];
    const edges: Edge[] = [];
    const processedUrls = new Set<string>();

    // Add internal links as nodes
    websiteData.internalLinks.slice(0, 15).forEach((link) => {
        const nodeId = generateNodeId(link.url);

        if (!processedUrls.has(nodeId)) {
            processedUrls.add(nodeId);

            nodes.push({
                id: nodeId,
                data: { label: link.title || 'Page' },
                position: { x: 0, y: 0 },
                style: {
                    background: '#18181B',
                    color: '#e5e7eb',
                    border: '1px solid #404049',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    fontSize: '13px',
                    minWidth: '100px',
                },
            });

            edges.push({
                id: `home-${nodeId}`,
                source: 'home',
                target: nodeId,
                animated: true,
                style: { stroke: '#7C3AED' },
            });
        }
    });

    // Add external links summary
    if (websiteData.externalLinks.length > 0) {
        const externalNode: Node = {
            id: 'external',
            data: { label: `External (${websiteData.externalLinks.length})` },
            position: { x: 0, y: 0 },
            style: {
                background: '#7C3AED',
                color: '#fff',
                border: '1px solid #6d28d9',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '13px',
            },
        };

        nodes.push(externalNode);
        edges.push({
            id: 'home-external',
            source: 'home',
            target: 'external',
            style: { stroke: '#818cf8', strokeDasharray: '5,5' },
        });
    }

    return { nodes, edges };
}
