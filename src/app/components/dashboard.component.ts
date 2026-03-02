import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatabaseService, Lesson, AttendanceRecord } from '../services/database.service';
import { MqttService } from '../services/mqtt.service';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  lessons: Lesson[] = [];
  selectedLessonId: number | null = null;
  attendanceRecords: AttendanceRecord[] = [];
  lateCount: number = 0;
  onTimeCount: number = 0;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  showSettings: boolean = false;

  // Backend API settings
  apiUrl: string = 'http://localhost:3000/api';
  isApiConnected: boolean = false;

  // MQTT settings
  mqttUrl: string = 'ws://localhost:9001';
  mqttUsername: string = '';
  mqttPassword: string = '';
  isMqttConnected: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private databaseService: DatabaseService,
    private mqttService: MqttService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSettings();
    this.setupMqttListener();
    this.autoConnect();
  }

  loadSettings(): void {
    const savedSettings = localStorage.getItem('dashboardSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      this.apiUrl = settings.apiUrl || this.apiUrl;
      this.mqttUrl = settings.mqttUrl || this.mqttUrl;
      this.mqttUsername = settings.mqttUsername || this.mqttUsername;
      this.mqttPassword = settings.mqttPassword || this.mqttPassword;
    }
  }

  /**
   * Automatically reconnect to previously-configured services on page load.
   */
  private async autoConnect(): Promise<void> {
    // Only auto-connect if the user has previously saved settings
    if (!localStorage.getItem('dashboardSettings')) {
      return;
    }

    // Auto-connect API
    await this.connectToApi();

    // Auto-connect MQTT (if credentials were saved)
    if (this.mqttUrl) {
      this.connectToMqtt().catch(() => {
        // MQTT is optional – silently ignore auto-connect failures
      });
    }
  }

  saveSettings(): void {
    const settings = {
      apiUrl: this.apiUrl,
      mqttUrl: this.mqttUrl,
      mqttUsername: this.mqttUsername,
      mqttPassword: this.mqttPassword
    };
    localStorage.setItem('dashboardSettings', JSON.stringify(settings));
    this.successMessage = 'Settings saved successfully';
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  async connectToApi(): Promise<void> {
    try {
      this.isLoading = true;
      this.errorMessage = '';

      this.databaseService.setApiUrl(this.apiUrl);
      await this.databaseService.connect({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'student_watcher',
        apiUrl: this.apiUrl
      });

      this.isApiConnected = true;
      this.successMessage = 'Backend API connected successfully';
      await this.loadLessons();
      setTimeout(() => (this.successMessage = ''), 3000);
    } catch (error) {
      this.isApiConnected = false;
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to connect to backend API';
      console.error('API connection error:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async connectToMqtt(): Promise<void> {
    try {
      this.isLoading = true;
      this.errorMessage = '';

      await this.mqttService.connect(this.mqttUrl, {
        username: this.mqttUsername || undefined,
        password: this.mqttPassword || undefined
      });
      this.isMqttConnected = true;
      this.successMessage = 'MQTT connected successfully';
      setTimeout(() => (this.successMessage = ''), 3000);
    } catch (error) {
      this.isMqttConnected = false;
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to connect to MQTT';
      console.error('MQTT connection error:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async loadLessons(): Promise<void> {
    try {
      this.isLoading = true;
      this.errorMessage = '';
      this.lessons = await this.databaseService.getLessons();
      this.attendanceRecords = [];
      this.selectedLessonId = null;
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Failed to load lessons';
      console.error('Error loading lessons:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async selectLesson(lessonId: number): Promise<void> {
    try {
      this.isLoading = true;
      this.errorMessage = '';
      this.selectedLessonId = lessonId;
      await this.loadAttendance(lessonId);
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Failed to load attendance';
      console.error('Error loading attendance:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async loadAttendance(lessonId: number): Promise<void> {
    try {
      this.attendanceRecords =
        await this.databaseService.getAttendanceForLesson(lessonId);
      this.calculateStats();
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'Failed to load attendance';
      console.error('Error loading attendance:', error);
    } finally {
      this.cdr.detectChanges();
    }
  }

  private calculateStats(): void {
    this.lateCount = this.attendanceRecords.filter(
      (r) => r.is_late
    ).length;
    this.onTimeCount = this.attendanceRecords.filter(
      (r) => !r.is_late
    ).length;
  }

  private setupMqttListener(): void {
    this.mqttService
      .getAttendanceEvents()
      .pipe(
        takeUntil(this.destroy$),
        filter(event => event !== null)
      )
      .subscribe(() => {
        if (this.selectedLessonId) {
          this.loadAttendance(this.selectedLessonId).catch((error) =>
            console.error('Error reloading attendance:', error)
          );
        }
      });

    this.mqttService
      .getRefreshEvents()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.selectedLessonId) {
          this.loadAttendance(this.selectedLessonId).catch((error) =>
            console.error('Error reloading attendance on refresh:', error)
          );
        }
      });
  }

  formatDate(date: Date | string): string {
    if (typeof date === 'string') {
      date = new Date(date);
    }
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  disconnectApi(): void {
    this.databaseService.disconnect().catch((error) =>
      console.error('Error disconnecting from API:', error)
    );
    this.isApiConnected = false;
    this.lessons = [];
    this.attendanceRecords = [];
    this.selectedLessonId = null;
  }

  disconnectMqtt(): void {
    this.mqttService.disconnect();
    this.isMqttConnected = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.disconnectApi();
    this.disconnectMqtt();
  }
}


