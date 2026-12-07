import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { LmsService } from './core/services/lms.service';
import { ToastService } from './core/services/toast.service';

describe('English Learning Portal', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the root App component', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should validate audio, video, and document file types and size limits', () => {
    const lms = TestBed.inject(LmsService);

    const validMp3 = new File(['audio'], 'lesson.mp3', { type: 'audio/mpeg' });
    expect(lms.validateMediaFile(validMp3, 'AUDIO')).toBeNull();

    const invalidAudio = new File(['txt'], 'notes.txt', { type: 'text/plain' });
    expect(lms.validateMediaFile(invalidAudio, 'AUDIO')).toContain('Unsupported file format');

    const validMp4 = new File(['video'], 'lecture.mp4', { type: 'video/mp4' });
    expect(lms.validateMediaFile(validMp4, 'VIDEO')).toBeNull();

    const validPdf = new File(['pdf'], 'worksheet.pdf', { type: 'application/pdf' });
    expect(lms.validateMediaFile(validPdf, 'DOCUMENT')).toBeNull();
  });

  it('should manage toast notifications', () => {
    const toast = TestBed.inject(ToastService);
    toast.success('Lesson saved');
    expect(toast.toasts().length).toBe(1);
    expect(toast.toasts()[0].type).toBe('success');

    toast.dismiss(toast.toasts()[0].id);
    expect(toast.toasts().length).toBe(0);
  });
});
