import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface Student {
  id: number;
  first_name: string;
  last_name: string;
}

export interface Lesson {
  id: number;
  user_id: number;
  room_id: number;
  start_date: Date;
  end_date: Date;
  room_name?: string;
  teacher_name?: string;
}

export interface AttendanceRecord {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  timestamp: Date;
  is_late: boolean;
}

export interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  apiUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private apiUrl: string = 'http://localhost:3000/api';
  private isConnected: boolean = false;

  constructor(private http: HttpClient) {}

  setApiUrl(url: string): void {
    this.apiUrl = url;
  }

  async connect(config: DatabaseConfig): Promise<void> {
    try {
      // For now, we'll assume the backend API is running at config.apiUrl or apiUrl
      if (config.apiUrl) {
        this.setApiUrl(config.apiUrl);
      }

      // Test the connection by making a simple request
      const result = await firstValueFrom(
        this.http.get<{ success: boolean }>(`${this.apiUrl}/health`)
          .pipe(catchError(this.handleError))
      );

      if (result.success) {
        this.isConnected = true;
        console.log('Connected to backend API');
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
      throw error;
    }
  }

  async getLessons(): Promise<Lesson[]> {
    if (!this.isConnected) {
      throw new Error('Not connected to backend API');
    }

    try {
      const lessons = await firstValueFrom(
        this.http.get<Lesson[]>(`${this.apiUrl}/lessons`)
          .pipe(catchError(this.handleError))
      );
      return lessons;
    } catch (error) {
      console.error('Error loading lessons:', error);
      throw error;
    }
  }

  async getAttendanceForLesson(lessonId: number): Promise<AttendanceRecord[]> {
    if (!this.isConnected) {
      throw new Error('Not connected to backend API');
    }

    try {
      const records = await firstValueFrom(
        this.http.get<AttendanceRecord[]>(`${this.apiUrl}/lessons/${lessonId}/attendance`)
          .pipe(catchError(this.handleError))
      );
      return records;
    } catch (error) {
      console.error('Error loading attendance:', error);
      throw error;
    }
  }

  async getStudentsForLesson(lessonId: number): Promise<Student[]> {
    if (!this.isConnected) {
      throw new Error('Not connected to backend API');
    }

    try {
      const students = await firstValueFrom(
        this.http.get<Student[]>(`${this.apiUrl}/lessons/${lessonId}/students`)
          .pipe(catchError(this.handleError))
      );
      return students;
    } catch (error) {
      console.error('Error loading students:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    this.isConnected = false;
    console.log('Disconnected from backend API');
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}


