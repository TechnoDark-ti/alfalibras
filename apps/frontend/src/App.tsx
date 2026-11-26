import React, { useEffect, useRef, useState } from 'react';
import { Results } from '@mediapipe/holistic';
import { LandmarkFrame } from './types/landmarks';
import { createHolisticTracker } from './services/mediapipe';
import { startCamera } from './services/camera';

export const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [label, setLabel] = useState<string>('BOM_DIA');
  const [sampleCount, setSampleCount] = useState<number>(0);
  
  const recordedSequence = useRef<LandmarkFrame[]>([]);
  const frameCounter = useRef<number>(0);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/api/v1/ws_stream';
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);
    wsRef.current = ws;

    const holistic = createHolisticTracker((results: Results) => {
      frameCounter.current += 1;

      const payload: LandmarkFrame = {
        frame_id: frameCounter.current,
        timestamp: Date.now() / 1000,
        pose: results.poseLandmarks || [],
        left_hand: results.leftHandLandmarks || [],
        right_hand: results.rightHandLandmarks || [],
        face: results.faceLandmarks || [],
      };

      // Streaming em tempo real via WebSocket
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      }

      // Acúmulo de sequência para gravação de dataset
      if (isRecording) {
        recordedSequence.current.push(payload);
      }
    });

    if (videoRef.current) {
      startCamera(videoRef.current, async () => {
        if (videoRef.current) {
          await holistic.send({ image: videoRef.current });
        }
      });
    }

    return () => {
      ws.close();
      holistic.close();
    };
  }, [isRecording]);

  const handleStartRecord = () => {
    recordedSequence.current = [];
    setIsRecording(true);
  };

  const handleStopAndSaveRecord = async () => {
    setIsRecording(false);
    if (recordedSequence.current.length === 0) return;

    try {
      const response = await fetch('http://localhost:8000/api/v1/dataset/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label,
          sequence: recordedSequence.current,
        }),
      });

      if (response.ok) {
        setSampleCount((prev) => prev + 1);
        alert(`Amostra para "${label}" salva com sucesso! (${recordedSequence.current.length} frames)`);
      } else {
        alert('Erro ao salvar a amostra no backend.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao salvar amostra.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f4f4f9', minHeight: '100vh' }}>
      <h1>AlfaLibras v2.0 - Studio de Coleta & Reconhecimento</h1>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3>Status do Sistema</h3>
          <p>WebSocket: <strong style={{ color: wsConnected ? 'green' : 'red' }}>{wsConnected ? 'Conectado' : 'Desconectado'}</strong></p>
          <p>Gravando: <strong>{isRecording ? 'SIM (Acumulando frames...)' : 'NÃO'}</strong></p>
          <p>Frames gravados: <strong>{recordedSequence.current.length}</strong></p>
          <p>Amostras salvas nesta sessão: <strong>{sampleCount}</strong></p>
        </div>

        <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', flexGrow: 1 }}>
          <h3>Coleta de Datasets (Sinais / Frases LIBRAS)</h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <label>Rótulo do Sinal/Frase:</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex: BOM_DIA, OBRIGADO, APRENDER"
              style={{ padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            {!isRecording ? (
              <button onClick={handleStartRecord} style={{ padding: '8px 16px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Iniciar Gravação
              </button>
            ) : (
              <button onClick={handleStopAndSaveRecord} style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Parar e Salvar (.parquet)
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', width: '640px', height: '480px' }}>
        <video
          ref={videoRef}
          style={{ width: '640px', height: '480px', transform: 'scaleX(-1)', borderRadius: '8px' }}
          autoPlay
          playsInline
        />
      </div>
    </div>
  );
};

export default App;