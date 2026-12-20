const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'

let scriptPromise: Promise<boolean> | null = null

export function loadRazorpayScript(): Promise<boolean> {
    if (typeof window === 'undefined') {
        return Promise.resolve(false)
    }

    if (typeof window.Razorpay === 'function') {
        return Promise.resolve(true)
    }

    if (scriptPromise) {
        return scriptPromise
    }

    scriptPromise = new Promise<boolean>((resolve) => {
        const existing = document.querySelector<HTMLScriptElement>(
            `script[src="${RAZORPAY_SCRIPT_SRC}"]`
        )

        const finish = (loaded: boolean) => {
            if (!loaded) {
                scriptPromise = null
            }
            resolve(loaded)
        }

        if (existing) {
            if (typeof window.Razorpay === 'function') {
                finish(true)
                return
            }
            const timer = window.setTimeout(() => {
                finish(typeof window.Razorpay === 'function')
            }, 8000)
            existing.addEventListener(
                'load',
                () => {
                    window.clearTimeout(timer)
                    finish(typeof window.Razorpay === 'function')
                },
                { once: true }
            )
            existing.addEventListener(
                'error',
                () => {
                    window.clearTimeout(timer)
                    finish(false)
                },
                { once: true }
            )
            return
        }

        const script = document.createElement('script')
        script.src = RAZORPAY_SCRIPT_SRC
        script.async = true
        const timer = window.setTimeout(() => {
            finish(typeof window.Razorpay === 'function')
        }, 10000)
        script.onload = () => {
            window.clearTimeout(timer)
            finish(typeof window.Razorpay === 'function')
        }
        script.onerror = () => {
            window.clearTimeout(timer)
            script.remove()
            finish(false)
        }
        document.body.appendChild(script)
    })

    return scriptPromise
}
