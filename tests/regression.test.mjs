import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

function loadTsModule(relativePath) {
    const absPath = path.resolve(process.cwd(), relativePath)
    const source = fs.readFileSync(absPath, 'utf8')
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            esModuleInterop: true,
        },
        fileName: absPath,
    })

    const mod = { exports: {} }
    const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText)
    fn(mod.exports, require, mod, absPath, path.dirname(absPath))
    return mod.exports
}

const blogs = loadTsModule('src/lib/blogs.ts')
const waBooking = loadTsModule('src/lib/whatsapp-booking-action.ts')
const waCommunities = loadTsModule('src/lib/whatsapp-communities.ts')
const referralConstants = loadTsModule('src/lib/referral-constants.ts')
const cloudinaryUrl = loadTsModule('src/lib/cloudinary-url.ts')

test('formatTimeAgo handles boundary ages cleanly (no "0 years ago")', () => {
    const daysAgoIso = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

    assert.equal(blogs.formatTimeAgo(undefined), 'Just now')
    assert.equal(blogs.formatTimeAgo('not-a-date'), 'Recently')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(1)), 'Yesterday')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(359)), '11 months ago')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(360)), '11 months ago')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(364)), '11 months ago')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(365)), '1 year ago')
    assert.equal(blogs.formatTimeAgo(daysAgoIso(740)), '2 years ago')
})

test('isPublishedPublicBlogPost excludes drafts and private posts', () => {
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: 'live-post', published: true }), true)
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: 'draft-post', draft: true }), false)
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: 'is-draft-post', isDraft: true }), false)
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: 'status-draft', status: 'draft' }), false)
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: 'unlisted', visibility: 'private' }), false)
    assert.equal(blogs.isPublishedPublicBlogPost({ slug: '' }), false)
})

test('parseBookingButtonPayload parses approve/reject interactive button IDs', () => {
    assert.deepEqual(waBooking.parseBookingButtonPayload('approve_booking_abc-123'), {
        action: 'approved',
        bookingId: 'abc-123',
    })
    assert.deepEqual(waBooking.parseBookingButtonPayload('reject_booking_99'), {
        action: 'rejected',
        bookingId: '99',
    })
    assert.deepEqual(waBooking.parseBookingButtonPayload('approve_xyz42'), {
        action: 'approved',
        bookingId: 'xyz42',
    })
    assert.equal(waBooking.parseBookingButtonPayload('random_button'), null)
    assert.equal(waBooking.parseBookingButtonPayload(''), null)
})

test('resolveBookingTransition enforces valid and idempotent transitions', () => {
    assert.deepEqual(waBooking.resolveBookingTransition('pending', 'approved'), {
        allowed: true,
        idempotent: false,
        nextStatus: 'approved',
    })
    assert.deepEqual(waBooking.resolveBookingTransition('approved', 'approved'), {
        allowed: true,
        idempotent: true,
        nextStatus: 'approved',
    })
    assert.deepEqual(waBooking.resolveBookingTransition('cancelled', 'approved'), {
        allowed: false,
        reason: 'invalid_state',
        currentStatus: 'cancelled',
    })
    assert.deepEqual(waBooking.resolveBookingTransition('approved', 'rejected'), {
        allowed: false,
        reason: 'invalid_state',
        currentStatus: 'approved',
    })
})

test('normalizeIndianPhone extracts last 10 digits consistently', () => {
    assert.equal(waBooking.normalizeIndianPhone('+91 91799 60232'), '9179960232')
    assert.equal(waBooking.normalizeIndianPhone('919179960232'), '9179960232')
    assert.equal(waBooking.normalizeIndianPhone('9179960232'), '9179960232')
    assert.equal(waBooking.normalizeIndianPhone(null), '')
})

test('referral milestone ladder computes exact ₹5–₹100 incremental credits', () => {
    const credits = Array.from({ length: 12 }, (_, idx) =>
        referralConstants.getNextListingCreditAmount(idx)
    )
    assert.deepEqual(credits, [5, 5, 2, 0, 13, 0, 0, 0, 0, 75, 0, 0])
    assert.equal(credits.reduce((a, b) => a + b, 0), 100)
    assert.equal(referralConstants.getMilestoneCumulativeTotal(1), 5)
    assert.equal(referralConstants.getMilestoneCumulativeTotal(2), 10)
    assert.equal(referralConstants.getMilestoneCumulativeTotal(3), 12)
    assert.equal(referralConstants.getMilestoneCumulativeTotal(5), 25)
    assert.equal(referralConstants.getMilestoneCumulativeTotal(10), 100)
})

test('getOptimizedImageUrl rewrites Cloudinary transforms cleanly without double-wrapping', () => {
    const src = 'https://res.cloudinary.com/dbfhzoeid/image/upload/f_auto,q_auto,w_1200/v1777986892/kanelijo-rooms/test.jpg'
    assert.equal(
        cloudinaryUrl.getOptimizedImageUrl(src, 1000, 'auto'),
        'https://res.cloudinary.com/dbfhzoeid/image/upload/f_auto,q_auto,w_1000/v1777986892/kanelijo-rooms/test.jpg'
    )
    const raw = 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1777986892/kanelijo-rooms/test.jpg'
    assert.equal(
        cloudinaryUrl.getOptimizedImageUrl(raw, 600, 'auto:eco'),
        'https://res.cloudinary.com/dbfhzoeid/image/upload/f_auto,q_auto:eco,w_600/v1777986892/kanelijo-rooms/test.jpg'
    )
    const external = 'https://example.com/image.jpg'
    assert.equal(cloudinaryUrl.getOptimizedImageUrl(external, 600, 'auto'), external)
    assert.equal(
        cloudinaryUrl.getOgImageUrl(src),
        'https://res.cloudinary.com/dbfhzoeid/image/upload/f_jpg,q_auto:good,w_1200,h_630,c_fill/v1777986892/kanelijo-rooms/test.jpg'
    )
    assert.equal(
        cloudinaryUrl.getOgImageUrl('/images/default_room.png'),
        'https://www.kanelijo.com/images/default_room.png'
    )
})

test('getCommunityJoinLink uses direct invite URLs when configured and wa.me fallback otherwise', () => {
    const direct = waCommunities.getCommunityJoinLink(
        'Sehore',
        'Rooms Available',
        'https://chat.whatsapp.com/Je8j3SORE6i2vgadUy3sbS'
    )
    assert.deepEqual(direct, {
        href: 'https://chat.whatsapp.com/Je8j3SORE6i2vgadUy3sbS',
        isDirectInvite: true,
    })

    const fallback = waCommunities.getCommunityJoinLink('Bhopal', 'MP Nagar')
    assert.equal(fallback.isDirectInvite, false)
    assert.match(fallback.href, /^https:\/\/wa\.me\/919179960232\?text=/)
})
