// SPDX-License-Identifier: AGPL-3.0-or-later
// Open 12 Axes — Pure Rust / WebAssembly Mathematical Core
// Zero dependencies (`no_std` compatible core math) for ultra-fast 12-dimensional vector analysis.

#![allow(clippy::manual_clamp)]

const AXIS_COUNT: usize = 12;
const CENTER: f64 = 50.0;
const AUGMENT_RADIUS: f64 = 8.0;

/// Compute the 4-component hybrid psychometric affinity score (0.0 to 100.0)
/// between a user's 12-axis vector (`u`) and a catalog entity's 12-axis vector (`t`).
///
/// Components:
/// 1. Quadratic Axis Proximity + Hyperbolic Tangent Polarity Crossing Penalty (42%)
/// 2. Damped / Augmented Centered Cosine Direction Similarity (33%)
/// 3. Mean Extremity / Intensity Calibration (18%)
/// 4. Non-linear L-infinity Outlier Penalty (7%)
#[no_mangle]
pub extern "C" fn compute_affinity_12d(u_ptr: *const f64, t_ptr: *const f64) -> f64 {
    let u = unsafe { core::slice::from_raw_parts(u_ptr, AXIS_COUNT) };
    let t = unsafe { core::slice::from_raw_parts(t_ptr, AXIS_COUNT) };
    affinity_slice(u, t)
}

pub fn affinity_slice(u: &[f64], t: &[f64]) -> f64 {
    let mut axis_sim_sum = 0.0;
    let mut dot_prod = 0.0;
    let mut norm_u_sq = 0.0;
    let mut norm_t_sq = 0.0;
    let mut intensity_u_sum = 0.0;
    let mut intensity_t_sum = 0.0;
    let mut max_diff = 0.0;

    for i in 0..AXIS_COUNT {
        let uv = u[i];
        let tv = t[i];
        let diff = (uv - tv).abs();
        if diff > max_diff {
            max_diff = diff;
        }

        // 1. Per-axis quadratic proximity
        let norm_diff = diff / 50.0;
        let base_sim = (1.0 - norm_diff * norm_diff).max(0.0);

        let cu = uv - CENTER;
        let ct = tv - CENTER;

        let axis_sim = if cu * ct < 0.0 {
            let pen = 1.0 - 0.45 * (cu.abs() / 25.0).tanh() * (ct.abs() / 25.0).tanh();
            base_sim * pen
        } else {
            base_sim
        };
        axis_sim_sum += axis_sim;

        // 2. Centered cosine accumulators
        dot_prod += cu * ct;
        norm_u_sq += cu * cu;
        norm_t_sq += ct * ct;

        // 3. Intensity accumulators
        intensity_u_sum += cu.abs();
        intensity_t_sum += ct.abs();
    }

    let comp_axis = 100.0 * (axis_sim_sum / AXIS_COUNT as f64);

    let k = (AXIS_COUNT as f64) * AUGMENT_RADIUS * AUGMENT_RADIUS;
    let denom = ((norm_u_sq + k) * (norm_t_sq + k)).sqrt();
    let cos_aug = if denom > 0.0 { (dot_prod + k) / denom } else { 1.0 };
    let comp_dir = 50.0 + 50.0 * cos_aug;

    let mean_int_u = intensity_u_sum / AXIS_COUNT as f64;
    let mean_int_t = intensity_t_sum / AXIS_COUNT as f64;
    let raw_mag = (100.0 - 2.0 * (mean_int_u - mean_int_t).abs()).max(0.0);
    let comp_mag = raw_mag * (comp_dir / 100.0).max(0.0);

    let comp_outlier = 100.0 * (1.0 - (max_diff / 100.0).powf(2.5)).max(0.0);

    let raw = 0.42 * comp_axis + 0.33 * comp_dir + 0.18 * comp_mag + 0.07 * comp_outlier;
    let clamped = if raw < 0.0 { 0.0 } else if raw > 100.0 { 100.0 } else { raw };
    (clamped * 10.0).round() / 10.0
}

/// Compute Pearson correlation coefficient between two slices of length `n`.
#[no_mangle]
pub extern "C" fn pearson_correlation(x_ptr: *const f64, y_ptr: *const f64, n: usize) -> f64 {
    if n < 2 {
        return 0.0;
    }
    let xs = unsafe { core::slice::from_raw_parts(x_ptr, n) };
    let ys = unsafe { core::slice::from_raw_parts(y_ptr, n) };

    let mut sum_x = 0.0;
    let mut sum_y = 0.0;
    for i in 0..n {
        sum_x += xs[i];
        sum_y += ys[i];
    }
    let mean_x = sum_x / n as f64;
    let mean_y = sum_y / n as f64;

    let mut num = 0.0;
    let mut sq_x = 0.0;
    let mut sq_y = 0.0;
    for i in 0..n {
        let dx = xs[i] - mean_x;
        let dy = ys[i] - mean_y;
        num += dx * dy;
        sq_x += dx * dx;
        sq_y += dy * dy;
    }
    let den = (sq_x * sq_y).sqrt();
    if den == 0.0 { 0.0 } else { num / den }
}
