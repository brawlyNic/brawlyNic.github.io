"""Entrauscht eine Lightmap mit Intel Open Image Denoise (liegt dem Blender-Paket bei)."""
import ctypes as C
import glob
import os
import sysconfig
import numpy as np


def entrausche(bild):
    ordner = os.path.join(sysconfig.get_paths()['platlib'], 'bpy', 'lib')
    pfad = sorted(glob.glob(ordner + '/libOpenImageDenoise.so*'))[0]
    L = C.CDLL(pfad, mode=C.RTLD_GLOBAL)
    P, S = C.c_void_p, C.c_size_t
    L.oidnNewDevice.restype = L.oidnNewFilter.restype = L.oidnNewBuffer.restype = L.oidnGetBufferData.restype = P
    L.oidnNewDevice.argtypes = [C.c_int]; L.oidnCommitDevice.argtypes = [P]; L.oidnNewFilter.argtypes = [P, C.c_char_p]
    L.oidnNewBuffer.argtypes = [P, S]; L.oidnGetBufferData.argtypes = [P]
    L.oidnSetFilterImage.argtypes = [P, C.c_char_p, P, C.c_int, S, S, S, S, S]
    L.oidnSetFilterBool.argtypes = [P, C.c_char_p, C.c_bool]; L.oidnCommitFilter.argtypes = L.oidnExecuteFilter.argtypes = [P]
    L.oidnGetDeviceError.argtypes = [P, C.POINTER(C.c_char_p)]
    h, b, _ = bild.shape; a = np.ascontiguousarray(bild, 'f4')
    d = L.oidnNewDevice(1); L.oidnCommitDevice(d)              # 1 = CPU
    ein, aus = L.oidnNewBuffer(d, a.nbytes), L.oidnNewBuffer(d, a.nbytes)
    C.memmove(L.oidnGetBufferData(ein), a.ctypes.data, a.nbytes)
    f = L.oidnNewFilter(d, b'RT')
    L.oidnSetFilterBool(f, b'hdr', True)
    for name, puffer in ((b'color', ein), (b'output', aus)):
        L.oidnSetFilterImage(f, name, puffer, 3, b, h, 0, 0, 0)  # 3 = Float3
    L.oidnCommitFilter(f); L.oidnExecuteFilter(f)
    fehler = C.c_char_p()
    if L.oidnGetDeviceError(d, C.byref(fehler)):
        raise RuntimeError(fehler.value)
    r = np.empty_like(a); C.memmove(r.ctypes.data, L.oidnGetBufferData(aus), a.nbytes)
    return r
