"use client";
import { motion } from "framer-motion";
import QRCode from "react-qr-code";
import { LuFileText, LuDownload } from "react-icons/lu";
import { profile } from "../../lib/data/profile";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";

function driveFileId(url) {
  const match = url.match(/\/file\/d\/([^/]+)/);
  return match ? match[1] : null;
}

export default function ResumeQR() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const fileId = driveFileId(profile.resumeUrl);

  const qrUrl = fileId
    ? `https://drive.google.com/file/d/${fileId}/preview`
    : profile.resumeUrl;
  const viewUrl = profile.resumeUrl;
  const downloadUrl = fileId
    ? `https://drive.google.com/uc?export=download&id=${fileId}`
    : profile.resumeUrl;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginTop: 28 }}
    >
      <div
        className="paper-card qr-card"
        style={{
          padding: "28px 32px",
          display: "flex",
          gap: 32,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {/* QR Code */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              padding: 10,
              borderRadius: 12,
              background: "#FFFFFF",
              border: "1px solid var(--border)",
              boxShadow: "var(--card-shadow)",
              display: "inline-flex",
            }}
          >
            <QRCode
              id="resume-qr-code"
              value={qrUrl}
              size={132}
              level="H"
              fgColor="#1C1917"
              bgColor="#FFFFFF"
            />
          </div>
          <span
            style={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: "0.66rem",
              color: "var(--text-muted)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Scan with phone
          </span>
        </div>

        {/* Text & Actions */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            ( 01-B ) — Quick Access
          </div>
          <h3
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              fontSize: "clamp(1.3rem, 2.5vw, 1.7rem)",
              fontWeight: 600,
              color: "var(--text-primary)",
              lineHeight: 1.2,
              marginBottom: 8,
            }}
          >
            Scan to View My <span className="gradient-text">Resume</span>
          </h3>
          <p
            style={{
              fontSize: "0.94rem",
              lineHeight: 1.65,
              color: "var(--text-secondary)",
              marginBottom: 20,
              maxWidth: 460,
            }}
          >
            Scan the QR code to preview my resume immediately in your mobile
            browser — no app or sign-in required.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a
              id="resume-view-btn"
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-primary"
            >
              <LuFileText size={15} /> View Resume
            </a>
            <a
              id="resume-download-btn"
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-secondary"
            >
              <LuDownload size={15} /> Download PDF
            </a>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media (max-width: 600px) {
          .qr-card {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 22px 20px !important;
          }
        }
      `}</style>
    </motion.div>
  );
}
