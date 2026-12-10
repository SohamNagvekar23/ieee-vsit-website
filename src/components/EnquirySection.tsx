"use client";
import React, {useState} from "react";

//Recipient Email-ID. The sender domain can only be the VSIT domain
const WEB3FORMS_ACCESS_KEY = "2db8b314-2c61-491d-bdab-e8b7769a48d4";
const COLLEGE_EMAIL_DOMAIN = "vsit.edu.in";
const EMAIL_PATTERN = new RegExp(
    `^[^\\s@]+@${COLLEGE_EMAIL_DOMAIN.replace(/\./g, "\\.")}$`,
    "i"
);

//States of the form submission process
type Status = "idle" | "sending" | "success" | "error";

const inputBox =
  "w-full border-2 rounded-xl bg-gray-800/60 px-4 py-4 text-white text-base placeholder-gray-500 transition-all duration-200 focus:outline-none focus:border-blue-400 focus:bg-gray-800/80";

const EnquirySection: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {

    e.preventDefault();
    const form = e.currentTarget;
    //Check if the botcheck checkbox is checked. This will indicate if it is a bot submission.
    if ((form.elements.namedItem("botcheck") as HTMLInputElement).checked) return;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: { name?: string; email?: string } = {};
    if (trimmedName.length < 2) nextErrors.name = "Please enter your full name.";
    if (!EMAIL_PATTERN.test(trimmedEmail))
      nextErrors.email = `Please use your VSIT college email (ending in @${COLLEGE_EMAIL_DOMAIN}).`;
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) return;

    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus("error");
      setMessage("Enquiries aren't set up yet. Please email us at ieee@vsit.edu.in instead.");
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "New IEEE-WIE VSIT joining enquiry",
          from_name: "IEEE-WIE VSIT Website",
          name: trimmedName,
          email: trimmedEmail,
          replyto: trimmedEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error();
      setStatus("success");
      setMessage("Thanks! We've received your enquiry and will get back to you on your college email.");
      setName("");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again, or email us at ieee@vsit.edu.in.");
    }
  };

  return (
    <section id="join" className="py-14 sm:py-20 bg-gray-900/50">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4">Join IEEE-WIE</h2>
        <div className="w-16 sm:w-24 h-1 bg-blue-500 mx-auto mb-8 sm:mb-12"></div>
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-300 text-base sm:text-lg text-center leading-relaxed mb-8 px-2">
            Interested in becoming a part of IEEE-WIE VSIT? Leave your details and our team will reach out to you.
          </p>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="glass-card rounded-2xl p-6 sm:p-10"
            style={{ background: "rgba(16, 25, 40, 0.6)" }}
          >
            <div className="mb-5 sm:mb-6">
              <label htmlFor="enquiry-name" className="block text-sm font-medium text-gray-300 mb-2">
                Name <span className="text-red-400">*</span>
              </label>
              <input
                id="enquiry-name"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "enquiry-name-error" : undefined}
                placeholder="Your full name"
                className={`${inputBox} ${errors.name ? "border-red-400" : "border-gray-600 hover:border-gray-500"}`}
                style={{ fontSize: "16px" }}
              />
              {errors.name && (
                <p id="enquiry-name-error" className="text-red-400 text-sm mt-2">{errors.name}</p>
              )}
            </div>
            <div className="mb-6 sm:mb-8">
              <label htmlFor="enquiry-email" className="block text-sm font-medium text-gray-300 mb-2">
                VSIT college email <span className="text-red-400">*</span>
              </label>
              <input
                id="enquiry-email"
                type="email"
                autoComplete="email"
                maxLength={100}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "enquiry-email-error" : undefined}
                placeholder={`yourname@${COLLEGE_EMAIL_DOMAIN}`}
                className={`${inputBox} ${errors.email ? "border-red-400" : "border-gray-600 hover:border-gray-500"}`}
                style={{ fontSize: "16px" }}
              />
              {errors.email && (
                <p id="enquiry-email-error" className="text-red-400 text-sm mt-2">{errors.email}</p>
              )}
            </div>
              {/*Checkbox for bot detection.*/}
            <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" className="hidden" />
            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-300 text-sm sm:text-base">
              {status === "sending" ? "Sending..." : "Send Enquiry"}
            </button>
            {message && (
              <p
                role="status"
                className={`text-center text-sm sm:text-base mt-6 ${status === "success" ? "text-green-400" : "text-red-400"}`}>
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default EnquirySection;