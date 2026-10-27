import { describe, it, expect, vi, beforeEach } from 'vitest';
import sharp from 'sharp';

const { put } = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock('@vercel/blob', () => ({ put }));

import { getFormData, AVATAR_MAX_BYTES } from './form.service';

function request(avatar?: File) {
	const f = new FormData();
	f.set('couleur', 'Rouge');
	f.set('domaine', 'D');
	f.set('cuvee', 'C');
	if (avatar) f.set('avatar', avatar);
	return { formData: async () => f } as unknown as Request;
}

describe('getFormData avatar handling', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		put.mockResolvedValue({ url: 'https://blob/x.webp' });
	});

	it('uploads a real image under a sanitized name', async () => {
		const png = await sharp({
			create: { width: 4, height: 4, channels: 3, background: '#f00' }
		})
			.png()
			.toBuffer();
		const { vinData } = await getFormData(
			request(new File([new Uint8Array(png)], '../évil name.png', { type: 'image/png' })),
			1
		);
		expect(put.mock.calls[0][0]).toBe('avatars/vil-name.webp');
		expect(vinData.imgUrl).toBe('https://blob/x.webp');
	});

	it('rejects a non-image file with a 400, without uploading', async () => {
		await expect(
			getFormData(request(new File(['not an image'], 'a.png', { type: 'image/png' })), 1)
		).rejects.toMatchObject({ status: 400 });
		expect(put).not.toHaveBeenCalled();
	});

	it('rejects an oversized file with a 400', async () => {
		const big = new File([new Uint8Array(AVATAR_MAX_BYTES + 1)], 'big.png');
		await expect(getFormData(request(big), 1)).rejects.toMatchObject({ status: 400 });
		expect(put).not.toHaveBeenCalled();
	});

	it('rejects an invalid colour with a 400', async () => {
		const f = new FormData();
		f.set('couleur', 'Bleu');
		f.set('domaine', 'D');
		f.set('cuvee', 'C');
		await expect(
			getFormData({ formData: async () => f } as unknown as Request, 1)
		).rejects.toMatchObject({ status: 400 });
	});
});
