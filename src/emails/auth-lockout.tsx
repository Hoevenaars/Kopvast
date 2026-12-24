import { EmailShell } from "@/emails/_components/email-shell";
import { Text } from "react-email";

export type AuthLockoutEmailProps = {
  project: string;
  date: string;
  time: string;
  ip: string;
  lockedUntilDate: string;
  lockedUntilTime: string;
  email?: string | null;
  surface?: string;
};

export function AuthLockoutEmail({
  project,
  date,
  time,
  ip,
  lockedUntilDate,
  lockedUntilTime,
  email,
  surface,
}: AuthLockoutEmailProps) {
  return (
    <EmailShell preview={`${project}: loginbron geblokkeerd`} eyebrow="Beveiliging" title="Loginbron geblokkeerd.">
      <Text className="mt-0 mb-[16px] text-[15px] leading-[24px] text-ink">
        Er zijn drie mislukte inlogpogingen binnen 15 minuten vastgelegd. Deze bron is 60 minuten geblokkeerd.
      </Text>
      <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">Project: {project}</Text>
      <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">Datum: {date}</Text>
      <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">Tijd: {time}</Text>
      <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">IP-adres: {ip}</Text>
      <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">
        Blokkade tot: {lockedUntilDate} {lockedUntilTime} (Europe/Amsterdam)
      </Text>
      {email ? (
        <Text className="mt-0 mb-[8px] text-[15px] leading-[24px] text-olive">Getroffen adres: {email}</Text>
      ) : null}
      {surface ? (
        <Text className="mt-0 mb-0 text-[15px] leading-[24px] text-olive">Omgeving: {surface}</Text>
      ) : null}
    </EmailShell>
  );
}

AuthLockoutEmail.PreviewProps = {
  project: "Kopvast",
  date: "24-12-2026",
  time: "22:52:00",
  ip: "203.0.113.10",
  lockedUntilDate: "24-12-2026",
  lockedUntilTime: "23:52:00",
  email: "contact@kopvast.nl",
  surface: "admin",
} satisfies AuthLockoutEmailProps;

export default AuthLockoutEmail;
