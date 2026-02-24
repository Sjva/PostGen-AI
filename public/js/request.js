const { createApp } = Vue;

createApp({
  data() {
    return {
      topic: "",
      platform: "Facebook",
      tone: "Friendly",
      language: "Ukrainian",
      loading: false,
      result: "",
      error: "",
      copied: false
    };
  },
  methods: {
    async generate() {
      this.error = "";
      this.result = "";
      this.copied = false;

      if (!this.topic || this.topic.trim().length < 5) {
        this.error = "Topic must contain at least 5 characters.";
        return;
      }

      this.loading = true;

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: this.topic,
            platform: this.platform,
            tone: this.tone,
            language: this.language
          })
        });

        const data = await res.json();
        if (data.error) throw new Error(data.error);

        this.result = data.text;
      } catch {
        this.error = "Failed to generate post.";
      } finally {
        this.loading = false;
      }
    },

    async copyText() {
      await navigator.clipboard.writeText(this.result);
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    },

    clearAll() {
      this.topic = "";
      this.result = "";
      this.error = "";
      this.copied = false;
      this.$nextTick(() => {
        document.querySelector("textarea")?.focus();
      });
    }
  }
}).mount("#app");
