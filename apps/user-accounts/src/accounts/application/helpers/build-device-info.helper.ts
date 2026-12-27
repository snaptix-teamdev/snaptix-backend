import { UAParser } from 'ua-parser-js';

export function buildDeviceInfo(userAgent: string): string {
  const ua = UAParser(userAgent);

  const device = [ua.device.type, ua.device.vendor, ua.device.model]
    .filter(Boolean)
    .join(' ');
  const deviceInfo = ua.device.type ? `Device: ${device};` : '';

  const os = [ua.os.name, ua.os.version].filter(Boolean).join(' ');
  const osInfo = `OS: ${os || 'Unknown'};`;

  const browser = [ua.browser.name, ua.browser.version]
    .filter(Boolean)
    .join(' ');
  const browserInfo = `Browser: ${browser || 'Unknown'}`;

  return `${deviceInfo} ${osInfo} ${browserInfo}`;
}
