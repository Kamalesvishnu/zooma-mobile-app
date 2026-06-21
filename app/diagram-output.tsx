import React, { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  PanResponder,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Line, Defs, Marker, Polygon, Polyline, Text as SvgText, Rect as SvgRect, G } from 'react-native-svg';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { DiagramData, DiagramNode, DiagramEdge } from '../utils/diagramEngine';
import { DiagramContext } from '@/contexts/DiagramContext';
import { authClient } from '@/utils/authClient';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';

const SWATCH_COLORS = ['#4F8EF7', '#34C759', '#FF9500', '#FF3B30'];

export default function DiagramOutputScreen() {
  const { id: queryId, diagramData: rawData, diagramType, title: queryTitle, idea: queryIdea } = useLocalSearchParams<{
    id?: string;
    diagramData?: string;
    diagramType?: string;
    title?: string;
    idea?: string;
  }>();

  const router = useRouter();
  const canvasRef = useRef<View>(null);
  const ctx = React.useContext(DiagramContext);

  const [projectId, setProjectId] = useState<string>(() => queryId || `proj_${Date.now()}`);
  const [title, setTitle] = useState<string>(() => queryTitle || 'Untitled Diagram');
  const [idea, setIdea] = useState<string>(() => queryIdea || '');
  const [nodes, setNodes] = useState<DiagramNode[]>([]);
  const [edges, setEdges] = useState<DiagramEdge[]>([]);
  const [canvasWidth, setCanvasWidth] = useState(900);
  const [canvasHeight, setCanvasHeight] = useState(860);
  const [loading, setLoading] = useState(false);

  // Load layout data on mount
  useEffect(() => {
    async function loadData() {
      if (rawData) {
        try {
          const parsed = JSON.parse(rawData);
          setNodes(parsed.nodes ?? []);
          setEdges(parsed.edges ?? []);
          setCanvasWidth(parsed.canvasWidth ?? 900);
          setCanvasHeight(parsed.canvasHeight ?? 860);
          return;
        } catch (e) {
          console.warn('[DiagramOutput] Failed to parse initial rawData:', e);
        }
      }

      if (queryId) {
        setLoading(true);
        try {
          const sessionRes = await authClient.getSession();
          const session = sessionRes?.data ?? null;
          if (session) {
            const Constants = require('expo-constants').default;
            const backendUrl = Constants.expoConfig?.extra?.backendUrl ?? 'http://localhost:3001';
            const response = await fetch(`${backendUrl}/api/projects/${queryId}`, {
              headers: {
                'Authorization': `Bearer ${session.session.token}`
              }
            });
            if (response.ok) {
              const project = await response.json();
              setProjectId(project.id);
              setTitle(project.title);
              setIdea(project.idea);
              const data = project.diagramData;
              setNodes(data.nodes ?? []);
              setEdges(data.edges ?? []);
              setCanvasWidth(data.canvasWidth ?? 900);
              setCanvasHeight(data.canvasHeight ?? 860);
              setLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn('[DiagramOutput] Failed to fetch project from backend:', err);
        }

        const local = ctx.diagrams.find(d => d.id === queryId);
        if (local) {
          console.log('[DiagramOutput] Loaded project from local context');
          setProjectId(local.id);
          setTitle(local.title);
          setIdea(local.idea);
          setNodes(local.nodes ?? []);
          setEdges(local.edges ?? []);
          setCanvasWidth(local.canvasWidth ?? 900);
          setCanvasHeight(local.canvasHeight ?? 860);
        }
        setLoading(false);
      }
    }

    loadData();
  }, [rawData, queryId]);

  // ── Edit modal state ─────────────────────────────────────────────────────────
  const [selectedNode, setSelectedNode] = useState<DiagramNode | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editColor, setEditColor] = useState('');

  const openEditModal = useCallback((node: DiagramNode) => {
    console.log('[DiagramOutput] Node tapped for editing:', node.id, node.label);
    setSelectedNode(node);
    setEditLabel(node.label);
    setEditColor(node.color ?? '#4F8EF7');
  }, []);

  const closeModal = useCallback(() => {
    setSelectedNode(null);
    setEditLabel('');
    setEditColor('');
  }, []);

  const handleSaveLabel = useCallback(() => {
    if (!selectedNode) return;
    console.log('[DiagramOutput] Save label:', selectedNode.id, '->', editLabel);
    setNodes(prev => prev.map(n => n.id === selectedNode.id ? { ...n, label: editLabel } : n));
    closeModal();
  }, [selectedNode, editLabel, closeModal]);

  const handleColorSelect = useCallback((color: string) => {
    if (!selectedNode) return;
    console.log('[DiagramOutput] Color selected for node:', selectedNode.id, '->', color);
    setEditColor(color);
    setNodes(prev => prev.map(n => n.id === selectedNode.id ? { ...n, color } : n));
  }, [selectedNode]);

  const handleDeleteNode = useCallback(() => {
    if (!selectedNode) return;
    console.log('[DiagramOutput] Delete node:', selectedNode.id);
    setNodes(prev => prev.filter(n => n.id !== selectedNode.id));
    setEdges(prev => prev.filter(e => e.from !== selectedNode.id && e.to !== selectedNode.id));
    closeModal();
  }, [selectedNode, closeModal]);

  const handleAddNode = useCallback(() => {
    const id = `node_${Date.now()}`;
    const offset = (nodes.length % 4) * 60;
    const mostCommonShape = (() => {
      const counts: Record<string, number> = {};
      nodes.forEach(n => { counts[n.shape] = (counts[n.shape] ?? 0) + 1; });
      let best = 'rounded';
      let bestCount = 0;
      Object.entries(counts).forEach(([shape, count]) => {
        if (count > bestCount) { best = shape; bestCount = count; }
      });
      return best as DiagramNode['shape'];
    })();
    const newNode: DiagramNode = {
      id,
      label: 'New Node',
      x: 150 + offset,
      y: 150 + offset,
      width: 140,
      height: 50,
      shape: mostCommonShape === 'system-boundary' || mostCommonShape === 'class-body' ? 'rounded' : mostCommonShape,
      color: '#4F8EF7',
      textColor: '#FFFFFF',
      fontSize: 13,
    };
    console.log('[DiagramOutput] Add node:', id, 'at', newNode.x, newNode.y);
    setNodes(prev => [...prev, newNode]);
  }, [nodes]);

  const handleUpdatePosition = useCallback((id: string, x: number, y: number) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, x, y } : n));
  }, []);

  const handleSaveProject = async () => {
    console.log('[DiagramOutput] Save button pressed');
    const sessionRes = await authClient.getSession();
    const session = sessionRes?.data ?? null;
    const diagramData = { nodes, edges, canvasWidth, canvasHeight };

    // Always save locally to context so history updates immediately!
    ctx.saveDiagram({
      id: projectId,
      title,
      category: diagramType ?? 'General',
      idea,
      nodes,
      edges,
      canvasWidth,
      canvasHeight,
      createdAt: new Date().toISOString(),
    });

    if (session) {
      try {
        const Constants = require('expo-constants').default;
        const backendUrl = Constants.expoConfig?.extra?.backendUrl ?? 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/projects`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.session.token}`
          },
          body: JSON.stringify({
            id: projectId,
            title,
            category: diagramType ?? 'General',
            idea,
            diagramData,
          }),
        });

        if (!response.ok) {
          throw new Error('Server save request failed');
        }
        Alert.alert('Saved', 'Diagram saved to your account database successfully!');
      } catch (err) {
        console.error('[DiagramOutput] Failed to save to database:', err);
        Alert.alert('Saved locally', 'Diagram saved locally, but database save failed.');
      }
    } else {
      Alert.alert('Saved locally', 'Saved locally. Sign in to sync diagrams across devices!');
    }
  };

  // ── Export Utilities ──────────────────────────────────────────────────────────
  const generateSvgXml = () => {
    let xml = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n`;
    xml += `<svg width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}" xmlns="http://www.w3.org/2000/svg" style="background-color: #F8FAFC;">\n`;
    
    xml += `  <defs>\n`;
    const colors = Array.from(new Set(edges.map(e => e.style?.color ?? '#64748B')));
    colors.forEach(color => {
      const cleanColor = color.replace('#', '');
      xml += `    <marker id="arrow_filled_${cleanColor}" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">\n`;
      xml += `      <polygon points="0 0, 10 3.5, 0 7" fill="${color}" />\n`;
      xml += `    </marker>\n`;
      xml += `    <marker id="arrow_open_${cleanColor}" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">\n`;
      xml += `      <polyline points="0 0, 10 3.5, 0 7" fill="none" stroke="${color}" stroke-width="1.5" />\n`;
      xml += `    </marker>\n`;
    });
    xml += `  </defs>\n`;

    const sysNodes = nodes.filter(n => n.shape === 'system-boundary');
    sysNodes.forEach(n => {
      xml += `  <g id="${n.id}">\n`;
      xml += `    <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" fill="rgba(241,245,249,0.5)" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="8,4" rx="8" />\n`;
      xml += `    <text x="${n.x + 12}" y="${n.y + 20}" font-family="sans-serif" font-size="12" fill="#64748B" font-weight="600">${n.label}</text>\n`;
      xml += `  </g>\n`;
    });

    edges.forEach(edge => {
      const fromNode = nodes.find(n => n.id === edge.from);
      const toNode = nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return;
      const x1 = fromNode.x + fromNode.width / 2;
      const y1 = fromNode.y + fromNode.height / 2;
      const x2 = toNode.x + toNode.width / 2;
      const y2 = toNode.y + toNode.height / 2;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const stroke = edge.style?.color ?? '#64748B';
      const strokeWidth = edge.style?.strokeWidth ?? 1.5;
      const dashed = edge.style?.dashed ? 'stroke-dasharray="6,4"' : '';
      let markerEnd = '';
      if (edge.arrowHead === 'filled') markerEnd = `marker-end="url(#arrow_filled_${stroke.replace('#', '')})"`;
      else if (edge.arrowHead === 'open') markerEnd = `marker-end="url(#arrow_open_${stroke.replace('#', '')})"`;

      xml += `  <g id="${edge.id}">\n`;
      xml += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${strokeWidth}" ${dashed} ${markerEnd} />\n`;
      if (edge.label) {
        xml += `    <text x="${mx}" y="${my - 6}" font-family="sans-serif" font-size="11" fill="#334155" text-anchor="middle">${edge.label}</text>\n`;
      }
      xml += `  </g>\n`;
    });

    nodes.filter(n => n.shape !== 'system-boundary').forEach(n => {
      const bg = n.color ?? '#64748B';
      const fg = n.textColor ?? '#FFFFFF';
      const fs = n.fontSize ?? 13;
      
      xml += `  <g id="${n.id}">\n`;
      if (n.shape === 'class-body') {
        const sectionH = n.height / 3;
        xml += `    <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" fill="#FFFFFF" stroke="${bg}" stroke-width="1.5" rx="4" />\n`;
        xml += `    <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${sectionH}" fill="${bg}" rx="4" />\n`;
        xml += `    <text x="${n.x + n.width / 2}" y="${n.y + sectionH / 2 + 4}" font-family="sans-serif" font-size="${fs}" font-weight="bold" fill="${fg}" text-anchor="middle">${n.label}</text>\n`;
        let attrY = n.y + sectionH + 12;
        (n.subLabels ?? []).slice(0, 2).forEach(sl => {
          xml += `    <text x="${n.x + 8}" y="${attrY}" font-family="monospace" font-size="10" fill="#1E293B">${sl}</text>\n`;
          attrY += 12;
        });
        xml += `    <line x1="${n.x}" y1="${n.y + sectionH * 2}" x2="${n.x + n.width}" y2="${n.y + sectionH * 2}" stroke="#CBD5E1" stroke-width="1" />\n`;
        let methodY = n.y + sectionH * 2 + 12;
        (n.subLabels ?? []).slice(2).forEach(sl => {
          xml += `    <text x="${n.x + 8}" y="${methodY}" font-family="monospace" font-size="10" fill="#1E293B">${sl}</text>\n`;
          methodY += 12;
        });
      } else {
        let rx = 8;
        if (n.shape === 'rect') rx = 0;
        else if (n.shape === 'rounded') rx = 12;
        else if (n.shape === 'ellipse' || n.shape === 'stadium') rx = n.height / 2;

        if (n.shape === 'diamond') {
          const cx = n.x + n.width / 2;
          const cy = n.y + n.height / 2;
          xml += `    <polygon points="${cx},${n.y} ${n.x + n.width},${cy} ${cx},${n.y + n.height} ${n.x},${cy}" fill="${bg}" />\n`;
        } else {
          xml += `    <rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" fill="${bg}" rx="${rx}" />\n`;
        }
        xml += `    <text x="${n.x + n.width / 2}" y="${n.y + n.height / 2 + 4}" font-family="sans-serif" font-size="${fs}" font-weight="600" fill="${fg}" text-anchor="middle">${n.label}</text>\n`;
      }
      xml += `  </g>\n`;
    });

    xml += `</svg>\n`;
    return xml;
  };

  const handleExportPng = async () => {
    try {
      if (Platform.OS === 'web') {
        const svgXml = generateSvgXml();
        const svgBlob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
        const blobURL = URL.createObjectURL(svgBlob);
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = canvasWidth;
          canvas.height = canvasHeight;
          const context = canvas.getContext('2d');
          context?.drawImage(image, 0, 0);
          const png = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.href = png;
          downloadLink.download = `${title.replace(/\s+/g, '_')}.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
          URL.revokeObjectURL(blobURL);
        };
        image.src = blobURL;
      } else {
        const uri = await captureRef(canvasRef, { format: 'png', quality: 1 });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Export PNG' });
        } else {
          Alert.alert('Exported', 'PNG saved to: ' + uri);
        }
      }
    } catch (e) {
      Alert.alert('PNG Export failed', String(e));
    }
  };

  const handleExportSvg = async () => {
    try {
      const svgXml = generateSvgXml();
      if (Platform.OS === 'web') {
        const element = document.createElement('a');
        const file = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
        element.href = URL.createObjectURL(file);
        element.download = `${title.replace(/\s+/g, '_')}.svg`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
      } else {
        const fileUri = `${FileSystem.cacheDirectory}${title.replace(/\s+/g, '_')}.svg`;
        await FileSystem.writeAsStringAsync(fileUri, svgXml, { encoding: FileSystem.EncodingType.UTF8 });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(fileUri, { mimeType: 'image/svg+xml', dialogTitle: 'Export SVG' });
        } else {
          Alert.alert('Exported', 'SVG saved to: ' + fileUri);
        }
      }
    } catch (e) {
      Alert.alert('SVG Export failed', String(e));
    }
  };

  const handleExportPdf = async () => {
    try {
      const svgXml = generateSvgXml();
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${title}</title>
          <style>
            body { margin: 0; padding: 0; background-color: white; display: flex; justify-content: center; align-items: center; height: 100vh; }
            svg { width: 100%; height: auto; max-width: 100%; max-height: 100%; }
          </style>
        </head>
        <body>
          ${svgXml}
        </body>
        </html>
      `;
      
      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(htmlContent);
          printWindow.document.close();
          printWindow.focus();
          setTimeout(() => {
            printWindow.print();
            printWindow.close();
          }, 250);
        } else {
          Alert.alert('Popup blocked', 'Please allow popups to export PDF.');
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export PDF' });
        } else {
          Alert.alert('Exported', 'PDF saved to: ' + uri);
        }
      }
    } catch (e) {
      Alert.alert('PDF Export failed', String(e));
    }
  };

  const handleExport = () => {
    Alert.alert(
      'Export Diagram',
      'Choose a format to export your diagram:',
      [
        { text: 'PNG Image', onPress: handleExportPng },
        { text: 'SVG Vector', onPress: handleExportSvg },
        { text: 'PDF Document', onPress: handleExportPdf },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  // ── Edge marker helpers ──────────────────────────────────────────────────────
  const edgeColors = useMemo(() => {
    const colorSet = new Set<string>();
    edges.forEach(e => {
      if (e.arrowHead === 'filled' || e.arrowHead === 'open') {
        colorSet.add(e.style?.color ?? '#64748B');
      }
    });
    return Array.from(colorSet);
  }, [edges]);

  const markerId = (type: 'filled' | 'open', color: string) => `arrow_${type}_${color.replace('#', '')}`;

  const nodeMap = useMemo(() => {
    const m: Record<string, DiagramNode> = {};
    nodes.forEach(n => { m[n.id] = n; });
    return m;
  }, [nodes]);

  // ── Empty / Loading states ───────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => { console.log('[DiagramOutput] Back pressed (loading state)'); router.back(); }}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{diagramType ?? 'Diagram'}</Text>
          <View style={styles.exportBtn} />
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Loading diagram...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (nodes.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => { console.log('[DiagramOutput] Back pressed (empty state)'); router.back(); }}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{diagramType ?? 'Diagram'}</Text>
          <View style={styles.exportBtn} />
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No diagram data available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const systemBoundaryNodes = nodes.filter(n => n.shape === 'system-boundary');
  const regularNodes = nodes.filter(n => n.shape !== 'system-boundary');

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => { console.log('[DiagramOutput] Back pressed'); router.back(); }}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{diagramType ?? 'Diagram'}</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={handleSaveProject} style={styles.exportBtn}>
            <Text style={[styles.exportText, { color: '#10B981' }]}>💾 Save</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExport} style={styles.exportBtn}>
            <Text style={styles.exportText}>⬇ Export</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Canvas ── */}
      <View style={{ flex: 1 }}>
        <ScrollView horizontal style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsHorizontalScrollIndicator>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator>
            <View
              ref={canvasRef}
              style={{ width: canvasWidth, height: canvasHeight, backgroundColor: '#F8FAFC', position: 'relative' }}
            >
              {/* SVG layer: boundaries + edges */}
              <Svg width={canvasWidth} height={canvasHeight} style={StyleSheet.absoluteFillObject}>
                <Defs>
                  {edgeColors.map(color => (
                    <React.Fragment key={color}>
                      <Marker id={markerId('filled', color)} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <Polygon points="0 0, 10 3.5, 0 7" fill={color} />
                      </Marker>
                      <Marker id={markerId('open', color)} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <Polyline points="0 0, 10 3.5, 0 7" fill="none" stroke={color} strokeWidth="1.5" />
                      </Marker>
                    </React.Fragment>
                  ))}
                </Defs>

                {systemBoundaryNodes.map(n => (
                  <G key={n.id}>
                    <SvgRect
                      x={n.x} y={n.y} width={n.width} height={n.height}
                      fill="rgba(241,245,249,0.5)" stroke="#94A3B8"
                      strokeWidth={1.5} strokeDasharray="8,4" rx={8}
                    />
                    <SvgText x={n.x + 12} y={n.y + 20} fontSize={12} fill="#64748B" fontWeight="600">
                      {n.label}
                    </SvgText>
                  </G>
                ))}

                {edges.map((edge: DiagramEdge) => {
                  const fromNode = nodeMap[edge.from];
                  const toNode = nodeMap[edge.to];
                  if (!fromNode || !toNode) return null;
                  const x1 = fromNode.x + fromNode.width / 2;
                  const y1 = fromNode.y + fromNode.height / 2;
                  const x2 = toNode.x + toNode.width / 2;
                  const y2 = toNode.y + toNode.height / 2;
                  const mx = (x1 + x2) / 2;
                  const my = (y1 + y2) / 2;
                  const stroke = edge.style?.color ?? '#64748B';
                  const strokeWidth = edge.style?.strokeWidth ?? 1.5;
                  const dashed = edge.style?.dashed;
                  let markerEnd: string | undefined;
                  if (edge.arrowHead === 'filled') markerEnd = `url(#${markerId('filled', stroke)})`;
                  else if (edge.arrowHead === 'open') markerEnd = `url(#${markerId('open', stroke)})`;
                  return (
                    <G key={edge.id}>
                      <Line
                        x1={x1} y1={y1} x2={x2} y2={y2}
                        stroke={stroke} strokeWidth={strokeWidth}
                        strokeDasharray={dashed ? '6,4' : undefined}
                        markerEnd={markerEnd}
                      />
                      {edge.label
                        ? <SvgText x={mx} y={my - 6} fontSize={11} fill="#334155" textAnchor="middle">{edge.label}</SvgText>
                        : null}
                    </G>
                  );
                })}
              </Svg>

              {/* Node layer */}
              {regularNodes.map((node: DiagramNode) => (
                <NodeView
                  key={node.id}
                  node={node}
                  onPress={openEditModal}
                  onUpdatePosition={handleUpdatePosition}
                />
              ))}
            </View>
          </ScrollView>
        </ScrollView>

        {/* ── Add Node button ── */}
        <View style={styles.addNodeContainer} pointerEvents="box-none">
          <TouchableOpacity style={styles.addNodeBtn} onPress={handleAddNode} activeOpacity={0.8}>
            <Text style={styles.addNodeText}>＋ Add Node</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Edit Modal ── */}
      <Modal
        visible={selectedNode !== null}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.modalOverlay} onPress={closeModal}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKAV}
          >
            <Pressable style={styles.panel} onPress={() => {}}>
              {/* Panel header */}
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Edit Node</Text>
                <TouchableOpacity onPress={closeModal} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>

              {/* Rename */}
              <Text style={styles.sectionLabel}>LABEL</Text>
              <TextInput
                style={styles.textInput}
                value={editLabel}
                onChangeText={setEditLabel}
                placeholder="Node label"
                placeholderTextColor="#94A3B8"
                returnKeyType="done"
                onSubmitEditing={handleSaveLabel}
              />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveLabel} activeOpacity={0.8}>
                <Text style={styles.saveBtnText}>Save Label</Text>
              </TouchableOpacity>

              {/* Color */}
              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>COLOR</Text>
              <View style={styles.swatchRow}>
                {SWATCH_COLORS.map(color => {
                  const isSelected = editColor === color;
                  return (
                    <Pressable
                      key={color}
                      style={[
                        styles.swatch,
                        { backgroundColor: color },
                        isSelected ? styles.swatchSelected : styles.swatchUnselected,
                      ]}
                      onPress={() => handleColorSelect(color)}
                    />
                  );
                })}
              </View>

              {/* Delete */}
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDeleteNode}
                activeOpacity={0.7}
              >
                <Text style={styles.deleteBtnText}>Delete Node</Text>
              </TouchableOpacity>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ── NodeView component ─────────────────────────────────────────────────────────

interface NodeViewProps {
  node: DiagramNode;
  onPress: (node: DiagramNode) => void;
  onUpdatePosition: (id: string, x: number, y: number) => void;
}

function NodeView({ node, onPress, onUpdatePosition }: NodeViewProps) {
  const { id, x, y, width, height, shape, color, textColor, fontSize, label, subLabels } = node;

  const pan = useRef(new Animated.ValueXY({ x, y })).current;

  useEffect(() => {
    pan.setValue({ x, y });
  }, [x, y]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gestureState) => {
        pan.flattenOffset();
        const dist = Math.sqrt(gestureState.dx * gestureState.dx + gestureState.dy * gestureState.dy);
        if (dist < 6) {
          onPress(node);
        } else {
          const finalX = Math.round((pan.x as any)._value);
          const finalY = Math.round((pan.y as any)._value);
          onUpdatePosition(id, finalX, finalY);
        }
      },
    })
  ).current;

  const baseStyle = {
    position: 'absolute' as const,
    left: pan.x,
    top: pan.y,
    width,
    height,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    overflow: 'hidden' as const,
    ...Platform.select({
      web: { cursor: 'grab' as any }
    })
  };

  if (shape === 'class-body') {
    const sectionH = height / 3;
    return (
      <Animated.View
        key={id}
        style={baseStyle}
        {...panResponder.panHandlers}
      >
        <View style={[{ width, height, justifyContent: 'flex-start', alignItems: 'stretch' }, { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: color ?? '#0F172A', borderRadius: 4 }]}>
          <View style={{ height: sectionH, backgroundColor: color ?? '#0F172A', justifyContent: 'center', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color ?? '#0F172A' }}>
            <Text style={{ color: textColor ?? '#FFFFFF', fontWeight: '700', fontSize: fontSize ?? 13 }}>{label}</Text>
          </View>
          <View style={{ height: sectionH, paddingHorizontal: 8, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: '#CBD5E1' }}>
            {(subLabels ?? []).slice(0, 2).map((sl, i) => <Text key={i} style={{ color: '#1E293B', fontSize: 10 }}>{sl}</Text>)}
          </View>
          <View style={{ height: sectionH, paddingHorizontal: 8, justifyContent: 'center' }}>
            {(subLabels ?? []).slice(2).map((sl, i) => <Text key={i} style={{ color: '#1E293B', fontSize: 10 }}>{sl}</Text>)}
          </View>
        </View>
      </Animated.View>
    );
  }

  let shapeStyle: object = {};
  let labelStyle: object = {};
  switch (shape) {
    case 'rect': shapeStyle = { borderRadius: 0 }; break;
    case 'rounded': shapeStyle = { borderRadius: 12 }; break;
    case 'ellipse': case 'stadium': shapeStyle = { borderRadius: height / 2 }; break;
    case 'diamond': shapeStyle = { transform: [{ rotate: '45deg' }] }; labelStyle = { transform: [{ rotate: '-45deg' }] }; break;
    default: shapeStyle = { borderRadius: 8 };
  }

  return (
    <Animated.View
      key={id}
      style={[baseStyle, { backgroundColor: color ?? '#64748B' }, shapeStyle]}
      {...panResponder.panHandlers}
    >
      <Text
        style={[{ color: textColor ?? '#FFFFFF', fontSize: fontSize ?? 13, fontWeight: '600', textAlign: 'center', paddingHorizontal: 6 }, labelStyle]}
        numberOfLines={3}
      >
        {label}
      </Text>
    </Animated.View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  backBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  backText: { fontSize: 15, color: '#6366F1', fontWeight: '600' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: '#0F172A', textAlign: 'center', marginHorizontal: 8 },
  exportBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  exportText: { fontSize: 14, color: '#6366F1', fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 15, color: '#94A3B8' },

  // Add Node
  addNodeContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  addNodeBtn: {
    backgroundColor: '#4F8EF7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 4,
  },
  addNodeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalKAV: { justifyContent: 'flex-end' },
  panel: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  panelTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  cancelText: { fontSize: 15, color: '#6366F1', fontWeight: '600' },

  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  saveBtn: {
    marginTop: 10,
    backgroundColor: '#6366F1',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  swatchRow: { flexDirection: 'row', gap: 12 },
  swatch: { width: 36, height: 36, borderRadius: 18 },
  swatchSelected: { borderWidth: 3, borderColor: '#0F172A' },
  swatchUnselected: { borderWidth: 3, borderColor: '#E2E8F0' },

  deleteBtn: { marginTop: 24, alignItems: 'center' },
  deleteBtnText: { fontSize: 15, color: '#FF3B30', fontWeight: '600' },
});
