import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import mqtt from 'mqtt';
import type { MqttClient } from 'mqtt';

export interface MqttAttendanceEvent {
  student_id: string;
  timestamp: Date;
  room_id?: string;
}

export interface MqttAuthOptions {
  username?: string;
  password?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class MqttService {
  private client: MqttClient | null = null;
  private attendanceEvents$ = new BehaviorSubject<MqttAttendanceEvent | null>(null);
  private refreshEvents$ = new Subject<void>();
  private isConnected$ = new BehaviorSubject<boolean>(false);

  constructor() {}

  /**
   * Ensures the broker URL uses a WebSocket protocol (ws:// or wss://)
   * since browsers cannot open raw TCP sockets (mqtt:// / mqtts://).
   */
  private normalizeUrl(url: string): string {
    const trimmed = url.trim();
    if (trimmed.startsWith('ws://') || trimmed.startsWith('wss://')) {
      return trimmed;
    }
    if (trimmed.startsWith('mqtts://')) {
      return trimmed.replace('mqtts://', 'wss://');
    }
    if (trimmed.startsWith('mqtt://')) {
      return trimmed.replace('mqtt://', 'ws://');
    }
    // No scheme at all – assume ws://
    return `ws://${trimmed}`;
  }

  connect(brokerUrl: string, options?: MqttAuthOptions): Promise<void> {
    const wsUrl = this.normalizeUrl(brokerUrl);
    console.log('Connecting to MQTT broker at', wsUrl);

    return new Promise((resolve, reject) => {
      try {
        const connectOptions: any = {
          clean: true,
          reconnectPeriod: 1000,
        };

        if (options?.username) {
          connectOptions.username = options.username;
        }
        if (options?.password) {
          connectOptions.password = options.password;
        }

        // Spread any additional options
        const { username, password, ...rest } = options || {};
        Object.assign(connectOptions, rest);

        this.client = mqtt.connect(wsUrl, connectOptions);

        this.client.on('connect', () => {
          console.log('Connected to MQTT broker');
          this.isConnected$.next(true);

          // Subscribe to topics
          this.client?.subscribe(['student-watcher/attendance', 'refresh'], (err) => {
            if (err) {
              console.error('Failed to subscribe to topics:', err);
              reject(err);
            } else {
              console.log('Subscribed to attendance and refresh topics');
              resolve();
            }
          });
        });

        this.client.on('message', (topic, message) => {
          if (topic === 'student-watcher/attendance') {
            try {
              const payload = JSON.parse(message.toString());
              this.attendanceEvents$.next({
                student_id: payload.student_id,
                timestamp: new Date(payload.timestamp),
                room_id: payload.room_id
              });
            } catch (error) {
              console.error('Failed to parse MQTT message:', error);
            }
          } else if (topic === 'refresh') {
            console.log('Refresh event received');
            this.refreshEvents$.next();
          }
        });

        this.client.on('error', (error) => {
          console.error('MQTT error:', error);
          this.isConnected$.next(false);
          reject(error);
        });

        this.client.on('close', () => {
          console.log('MQTT connection closed');
          this.isConnected$.next(false);
        });

        this.client.on('offline', () => {
          console.log('MQTT connection offline');
          this.isConnected$.next(false);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  getAttendanceEvents(): Observable<MqttAttendanceEvent | null> {
    return this.attendanceEvents$.asObservable();
  }

  getRefreshEvents(): Observable<void> {
    return this.refreshEvents$.asObservable();
  }

  getConnectionStatus(): Observable<boolean> {
    return this.isConnected$.asObservable();
  }

  disconnect(): void {
    if (this.client) {
      this.client.unsubscribe(['student-watcher/attendance', 'refresh']);
      this.client.end();
      this.client = null;
      this.isConnected$.next(false);
      console.log('Disconnected from MQTT broker');
    }
  }

  isConnected(): boolean {
    return this.client?.connected || false;
  }
}




